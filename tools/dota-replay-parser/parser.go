package main

import (
	"bytes"
	"compress/bzip2"
	"compress/gzip"
	"encoding/json"
	"fmt"
	"io"
	"math"
	"strings"

	"github.com/dotabuff/manta"
	"github.com/dotabuff/manta/dota"
	"github.com/klauspost/compress/zstd"
)

const tickRate = 30.0
const sampleEveryTicks = 6

type track struct {
	Player    int              `json:"player"`
	HeroID    int              `json:"heroId"`
	X         []int            `json:"x"`
	Y         []int            `json:"y"`
	HP        []int            `json:"hp"`
	MaxHP     []int            `json:"mhp"`
	Mana      []int            `json:"mp"`
	Level     []int            `json:"lvl"`
	Alive     []int            `json:"alive"`
	Items     []inventoryEvent `json:"items,omitempty"`
	Abilities []abilityEvent   `json:"abilities,omitempty"`
}

type itemState struct {
	Slot    int    `json:"slot"`
	Key     string `json:"key"`
	Charges int    `json:"charges,omitempty"`
}

type inventoryEvent struct {
	T     float64     `json:"t"`
	Items []itemState `json:"items"`
}

type abilityState struct {
	Key   string `json:"key"`
	Level int    `json:"lvl"`
}

type abilityEvent struct {
	T         float64        `json:"t"`
	Abilities []abilityState `json:"abilities"`
}

type buildingTrack struct {
	Index int32  `json:"id"`
	Name  string `json:"name"`
	Team  int    `json:"team"`
	Class string `json:"class"`
	X     int    `json:"x"`
	Y     int    `json:"y"`
	HP    []int  `json:"hp"`
	MaxHP []int  `json:"mhp"`
	Alive []int  `json:"alive"`
}

type rawReplay struct {
	Format    string    `json:"format"`
	Version   int       `json:"version"`
	TickRate  float64   `json:"tickRate"`
	Duration  float64   `json:"duration"`
	GameStart float64   `json:"gameStart"`
	EndTick   uint32    `json:"endTick"`
	Times     []float64 `json:"times"`
	Tracks    []*track  `json:"tracks"`
	Buildings []*buildingTrack `json:"buildings,omitempty"`
}

// parseReplay consumes a raw PBDEMS2 replay or a Valve bzip2/zstd/gzip envelope.
// It returns compact JSON with 5 Hz samples for the ten selected heroes.
func parseReplay(data []byte, duration float64) ([]byte, error) {
	raw, err := decompressReplay(data)
	if err != nil {
		return nil, err
	}
	p, err := manta.NewStreamParser(bytes.NewReader(raw))
	if err != nil {
		return nil, fmt.Errorf("manta: %w", err)
	}
	res := &rawReplay{Format: "vscl-dota-tracks", Version: 1, TickRate: tickRate, Duration: duration}
	var prIdx, rulesIdx int32 = -1, -1
	var gameStart float64
	recording := false
	var recordedTicks []uint32
	tracks := make([]*track, 10)
	itemsSig := make([]string, 10)
	abilitiesSig := make([]string, 10)
	buildingByIndex := make(map[int32]*buildingTrack)
	var buildings []*buildingTrack
	for i := range tracks {
		tracks[i] = &track{Player: i, X: []int{}, Y: []int{}, HP: []int{}, MaxHP: []int{}, Mana: []int{}, Level: []int{}, Alive: []int{}}
	}
	p.OnEntity(func(e *manta.Entity, _ manta.EntityOp) error {
		class := e.GetClassName()
		if class != "CDOTA_BaseNPC_Tower" && class != "CDOTA_BaseNPC_Fort" && class != "CDOTA_BaseNPC_Barracks" {
			return nil
		}
		index := e.GetIndex()
		if _, exists := buildingByIndex[index]; exists {
			return nil
		}
		x, y, _ := position(e)
		team := int(num(e, "m_iTeamNum"))
		if team == 2 {
			team = 0
		} else if team == 3 {
			team = 1
		}
		b := &buildingTrack{
			Index: index, Name: entityKey(p, e), Team: team, Class: class, X: x, Y: y,
			HP: make([]int, len(recordedTicks)), MaxHP: make([]int, len(recordedTicks)), Alive: make([]int, len(recordedTicks)),
		}
		buildingByIndex[index] = b
		buildings = append(buildings, b)
		return nil
	})
	p.Callbacks.OnCNETMsg_Tick(func(_ *dota.CNETMsg_Tick) error {
		tick := p.Tick
		if prIdx < 0 || rulesIdx < 0 {
			for _, e := range p.FilterEntity(func(e *manta.Entity) bool {
				name := e.GetClassName()
				return name == "CDOTA_PlayerResource" || name == "CDOTAGamerulesProxy"
			}) {
				if e.GetClassName() == "CDOTA_PlayerResource" && prIdx < 0 {
					prIdx = e.GetIndex()
				}
				if e.GetClassName() == "CDOTAGamerulesProxy" && rulesIdx < 0 {
					rulesIdx = e.GetIndex()
				}
			}
		}
		if prIdx < 0 || rulesIdx < 0 {
			return nil
		}
		rules := p.FindEntity(rulesIdx)
		if rules == nil {
			return nil
		}
		if gameStart == 0 {
			gameStart = num(rules, "m_pGameRules.m_flGameStartTime")
		}
		if tick%sampleEveryTicks != 0 {
			return nil
		}
		pr := p.FindEntity(prIdx)
		if pr == nil {
			return nil
		}
		// Gather the state first. We only start buffering once all ten selected
		// hero handles resolve; before that the pick-screen placeholders are not
		// the real match state.
		sx := make([]int, 10)
		sy := make([]int, 10)
		shp := make([]int, 10)
		smhp := make([]int, 10)
		smp := make([]int, 10)
		slv := make([]int, 10)
		sal := make([]int, 10)
		sheroes := make([]*manta.Entity, 10)
		ready := 0
		for i := 0; i < 10; i++ {
			prefix := fmt.Sprintf("m_vecPlayerTeamData.%04d.", i)
			handle := uint64(num(pr, prefix+"m_hSelectedHero"))
			heroID := int(num(pr, prefix+"m_nSelectedHeroID"))
			var he *manta.Entity
			if handle > 0 && handle != 0xffffff {
				he = p.FindEntityByHandle(handle)
			}
			if he == nil || heroID == 0 || !strings.HasPrefix(he.GetClassName(), "CDOTA_Unit_Hero_") {
				continue
			}
			sheroes[i] = he
			if tracks[i].HeroID == 0 {
				tracks[i].HeroID = heroID
			}
			ready++
			sx[i], sy[i], _ = position(he)
			shp[i] = int(num(he, "m_iHealth"))
			smhp[i] = int(num(he, "m_iMaxHealth"))
			smp[i] = int(num(he, "m_flMana"))
			slv[i] = int(num(he, "m_iCurrentLevel"))
			life := int(num(he, "m_lifeState"))
			if life == 0 && shp[i] > 0 {
				sal[i] = 1
			}
		}
		if !recording {
			if ready < 10 {
				return nil
			}
			recording = true
		}
		recordedTicks = append(recordedTicks, tick)
		for i := 0; i < 10; i++ {
			t := tracks[i]
			t.X = append(t.X, sx[i])
			t.Y = append(t.Y, sy[i])
			t.HP = append(t.HP, shp[i])
			t.MaxHP = append(t.MaxHP, smhp[i])
			t.Mana = append(t.Mana, smp[i])
			t.Level = append(t.Level, slv[i])
			t.Alive = append(t.Alive, sal[i])
		}
		if gameStart > 0 {
			tsec := float64(tick)/tickRate - gameStart
			if tsec >= 0 {
				for i := 0; i < 10; i++ {
					he := sheroes[i]
					if he == nil {
						continue
					}
					inv := sampleInventory(p, he)
					isig := itemSignature(inv)
					if isig != itemsSig[i] {
						itemsSig[i] = isig
						tracks[i].Items = append(tracks[i].Items, inventoryEvent{T: math.Round(tsec*100) / 100, Items: inv})
					}
					ab := sampleAbilities(p, he)
					asig := abilitySignature(ab)
					if asig != abilitiesSig[i] {
						abilitiesSig[i] = asig
						tracks[i].Abilities = append(tracks[i].Abilities, abilityEvent{T: math.Round(tsec*100) / 100, Abilities: ab})
					}
				}
				for _, b := range buildings {
					hp, mhp, alive := 0, 0, 0
					if be := p.FindEntity(b.Index); be != nil {
						hp = int(num(be, "m_iHealth"))
						mhp = int(num(be, "m_iMaxHealth"))
						if hp > 0 {
							alive = 1
						}
					}
					b.HP = append(b.HP, hp)
					b.MaxHP = append(b.MaxHP, mhp)
					b.Alive = append(b.Alive, alive)
				}
			}
		}
		return nil
	})
	if err := p.Start(); err != nil {
		return nil, fmt.Errorf("replay parse: %w", err)
	}
	res.GameStart = gameStart
	res.EndTick = p.Tick
	if gameStart > 0 {
		keep := make([]bool, len(recordedTicks))
		for i, tick := range recordedTicks {
			gtime := float64(tick)/tickRate - gameStart
			if gtime < -0.05 || (duration > 0 && gtime > duration+0.2) {
				continue
			}
			if gtime < 0 {
				gtime = 0
			}
			if len(res.Times) > 0 && gtime < res.Times[len(res.Times)-1] {
				continue
			}
			keep[i] = true
			res.Times = append(res.Times, math.Round(gtime*100)/100)
		}
		for _, t := range tracks {
			t.X = filterInts(t.X, keep)
			t.Y = filterInts(t.Y, keep)
			t.HP = filterInts(t.HP, keep)
			t.MaxHP = filterInts(t.MaxHP, keep)
			t.Mana = filterInts(t.Mana, keep)
			t.Level = filterInts(t.Level, keep)
			t.Alive = filterInts(t.Alive, keep)
		}
		for _, b := range buildings {
			if len(b.HP) < len(keep) {
				pad := len(keep) - len(b.HP)
				b.HP = append(make([]int, pad), b.HP...)
				b.MaxHP = append(make([]int, pad), b.MaxHP...)
				b.Alive = append(make([]int, pad), b.Alive...)
			}
			b.HP = filterInts(b.HP, keep)
			b.MaxHP = filterInts(b.MaxHP, keep)
			b.Alive = filterInts(b.Alive, keep)
		}
		if duration > 0 {
			for _, t := range tracks {
				items := t.Items[:0]
				for _, ev := range t.Items {
					if ev.T <= duration+0.2 {
						items = append(items, ev)
					}
				}
				t.Items = items
				abilities := t.Abilities[:0]
				for _, ev := range t.Abilities {
					if ev.T <= duration+0.2 {
						abilities = append(abilities, ev)
					}
				}
				t.Abilities = abilities
			}
		}
	}
	for _, t := range tracks {
		if len(t.X) > 0 {
			res.Tracks = append(res.Tracks, t)
		}
	}
	for _, b := range buildings {
		if b.Name == "" {
			b.Name = classNameKey(b.Class)
		}
	}
	res.Buildings = buildings
	if len(res.Tracks) != 10 {
		return nil, fmt.Errorf("replay has %d hero tracks, expected 10", len(res.Tracks))
	}
	return json.Marshal(res)
}

func decompressReplay(data []byte) ([]byte, error) {
	if len(data) >= 4 && data[0] == 0x28 && data[1] == 0xb5 && data[2] == 0x2f && data[3] == 0xfd {
		dec, err := zstd.NewReader(nil, zstd.WithDecoderConcurrency(1))
		if err != nil {
			return nil, err
		}
		defer dec.Close()
		out, err := dec.DecodeAll(data, nil)
		if err != nil {
			return nil, fmt.Errorf("zstd replay: %w", err)
		}
		return out, nil
	}
	if len(data) >= 3 && data[0] == 'B' && data[1] == 'Z' && data[2] == 'h' {
		out, err := io.ReadAll(bzip2.NewReader(bytes.NewReader(data)))
		if err != nil {
			return nil, fmt.Errorf("bzip2 replay: %w", err)
		}
		return out, nil
	}
	if len(data) >= 2 && data[0] == 0x1f && data[1] == 0x8b {
		zr, err := gzip.NewReader(bytes.NewReader(data))
		if err != nil {
			return nil, err
		}
		defer zr.Close()
		out, err := io.ReadAll(zr)
		if err != nil {
			return nil, fmt.Errorf("gzip replay: %w", err)
		}
		return out, nil
	}
	return data, nil
}

func filterInts(in []int, keep []bool) []int {
	out := make([]int, 0, len(in))
	for i, v := range in {
		if i < len(keep) && keep[i] {
			out = append(out, v)
		}
	}
	return out
}

func position(e *manta.Entity) (int, int, int) {
	cx := num(e, "CBodyComponent.m_cellX")
	cy := num(e, "CBodyComponent.m_cellY")
	cz := num(e, "CBodyComponent.m_cellZ")
	vx := num(e, "CBodyComponent.m_vecX")
	vy := num(e, "CBodyComponent.m_vecY")
	vz := num(e, "CBodyComponent.m_vecZ")
	return int(math.Round(cx*128 + vx - 16384)), int(math.Round(cy*128 + vy - 16384)), int(math.Round(cz*128 + vz - 16384))
}

func num(e *manta.Entity, name string) float64 {
	switch v := e.Get(name).(type) {
	case int32:
		return float64(v)
	case uint32:
		return float64(v)
	case int64:
		return float64(v)
	case uint64:
		return float64(v)
	case float32:
		return float64(v)
	case float64:
		return v
	case bool:
		if v {
			return 1
		}
	}
	return 0
}

func entityKey(p *manta.Parser, e *manta.Entity) string {
	if idx, ok := e.GetInt32("m_pEntity.m_nameStringTableIndex"); ok && idx > 0 {
		if name, ok := p.LookupStringByIndex("EntityNames", idx); ok && name != "" {
			return name
		}
	}
	return ""
}

func snakeCase(s string) string {
	var b strings.Builder
	for i, r := range s {
		if r >= 'A' && r <= 'Z' {
			if i > 0 && s[i-1] != '_' {
				b.WriteByte('_')
			}
			b.WriteRune(r + ('a' - 'A'))
		} else {
			b.WriteRune(r)
		}
	}
	return b.String()
}

func classNameKey(class string) string {
	return snakeCase(class)
}

func sampleInventory(p *manta.Parser, hero *manta.Entity) []itemState {
	slots := []int{0, 1, 2, 3, 4, 5, 6, 7, 8, 15, 16, 17}
	out := make([]itemState, 0, len(slots))
	for _, slot := range slots {
		handle := uint64(num(hero, fmt.Sprintf("m_hItems.%04d", slot)))
		if handle == 0 || handle == 0xffffff {
			continue
		}
		item := p.FindEntityByHandle(handle)
		if item == nil {
			continue
		}
		key := entityKey(p, item)
		if key == "" {
			key = "item_" + snakeCase(strings.TrimPrefix(item.GetClassName(), "CDOTA_Item_"))
		}
		if !strings.HasPrefix(key, "item_") {
			key = "item_" + key
		}
		out = append(out, itemState{Slot: slot, Key: key, Charges: int(num(item, "m_iCurrentCharges"))})
	}
	return out
}

func sampleAbilities(p *manta.Parser, hero *manta.Entity) []abilityState {
	out := make([]abilityState, 0, 6)
	for slot := 0; slot < 6; slot++ {
		handle := uint64(num(hero, fmt.Sprintf("m_vecAbilities.%04d", slot)))
		if handle == 0 || handle == 0xffffff {
			continue
		}
		ability := p.FindEntityByHandle(handle)
		if ability == nil || !strings.HasPrefix(ability.GetClassName(), "CDOTA_Ability_") || strings.Contains(ability.GetClassName(), "Special_Bonus") {
			continue
		}
		level := int(num(ability, "m_iLevel"))
		if level <= 0 {
			continue
		}
		key := snakeCase(strings.TrimPrefix(ability.GetClassName(), "CDOTA_Ability_"))
		out = append(out, abilityState{Key: key, Level: level})
	}
	return out
}

func itemSignature(items []itemState) string {
	var b strings.Builder
	for _, item := range items {
		fmt.Fprintf(&b, "%d:%s:%d;", item.Slot, item.Key, item.Charges)
	}
	return b.String()
}

func abilitySignature(abilities []abilityState) string {
	var b strings.Builder
	for _, ability := range abilities {
		fmt.Fprintf(&b, "%s:%d;", ability.Key, ability.Level)
	}
	return b.String()
}
