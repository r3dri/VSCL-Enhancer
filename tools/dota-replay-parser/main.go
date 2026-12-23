//go:build !js || !wasm

package main

import (
	"flag"
	"fmt"
	"os"
)

func main() {
	in := flag.String("in", "", "Valve replay (raw .dem, bzip2 or zstd; .bz2 name is not trusted)")
	out := flag.String("out", "", "output tracks JSON")
	duration := flag.Float64("duration", 0, "match duration in seconds (from OpenDota)")
	flag.Parse()
	if *in == "" || *out == "" {
		fmt.Fprintln(os.Stderr, "usage: fvdota -in replay -out tracks.json -duration 1488")
		os.Exit(2)
	}
	data, err := os.ReadFile(*in)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	buf, err := parseReplay(data, *duration)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	if err := os.WriteFile(*out, buf, 0o644); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Fprintf(os.Stderr, "wrote %s (%d bytes)\n", *out, len(buf))
}
