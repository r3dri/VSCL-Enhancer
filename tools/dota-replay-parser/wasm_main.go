//go:build js && wasm

package main

import (
	"syscall/js"
)

func main() {
	js.Global().Set("fvParseReplay", js.FuncOf(func(_ js.Value, args []js.Value) any {
		if len(args) < 2 {
			return js.Global().Get("Error").New("fvParseReplay expects (Uint8Array, durationSeconds)")
		}
		input := args[0]
		n := input.Get("byteLength").Int()
		data := make([]byte, n)
		js.CopyBytesToGo(data, input)
		out, err := parseReplay(data, args[1].Float())
		if err != nil {
			return js.Global().Get("Error").New(err.Error())
		}
		result := js.Global().Get("Uint8Array").New(len(out))
		js.CopyBytesToJS(result, out)
		return result
	}))
	select {}
}
