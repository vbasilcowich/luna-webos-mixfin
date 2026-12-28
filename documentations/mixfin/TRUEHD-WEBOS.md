# Dolby TrueHD on webOS 5

[Español](TRUEHD-WEBOS.es.md) · [Test instructions](LG-TESTING.md#5-compare-dts-dts-hd-and-dolby-truehd) · [Playback tests](EXPERIMENTAL-PLAYBACK.md)

## Alpha 5 on the LG CX

The owner of an LG OLED55CX6LA running webOS 5, firmware 04.63.25, with a Hisense AX5140Q over eARC reported **Dolby Vision and Dolby Atmos working without noticeable delay** on 2.13.8. The title, selected track, Dolby Vision profile, Jellyfin decision and receiver input format were not recorded for this test. Atmos can arrive over Dolby Digital Plus or TrueHD. **Lossless TrueHD passthrough remains unconfirmed.** The same applies to DTS-HD MA.

| Evidence | What it establishes |
| --- | --- |
| File metadata and selected stream index | Which track the viewer requested |
| Jellyfin session and any matching FFmpeg log | What the server copied, remuxed or converted |
| Native player track information | Which stream the TV selected, if exposed |
| Receiver input format for the same interval | The audio format presented to the receiver, if it identifies the carrier |

## Earlier sessions and the meaning of Full-rate

In an earlier *John Wick 3* session Jellyfin converted TrueHD/Atmos 7.1 to AC-3 5.1. The old device profile excluded TrueHD by default and limited channels. That could explain conversion. Channel limits, bitrate, container, video, subtitles and playback mode also affect the decision. The original complete request and decision were unavailable.

In a separate Jellyfin 10.11.6 session, the dashboard reported Direct Play and no new matching FFmpeg conversion was seen. The owner reported choosing TrueHD with manual passthrough enabled and seeing Atmos on the soundbar. A direct MKV can contain more than one audio stream. This evidence does not establish the active native track and receiver input together. Earlier packages could also report different interface and player client names. Use the installed app version and match the active title and advancing position. Since Alpha 4 both components advertise Mixfin for webOS with the package version.

The owner's read-only report for DTS Enabler 2.121.6 included the CX kernel `4.4.84-219.jc14tvmr.6`, the HBR marker, `hd-4.4-hbr` with outcome `on`, the loaded `earc_route` module and a `forced` verdict. The [marker logic](https://github.com/josippapez/dts_restore_plus/blob/webos25-2.121.6/webos25/app/service/lib/hd44.js#L19-L33) and [startup script](https://github.com/josippapez/dts_restore_plus/blob/webos25-2.121.6/webos25/restore/init_4.4.sh#L435-L464) support the conclusion that Full-rate was requested. Firmware 04.63.25 and this receiver combination remain unverified. A report for 04.64.00 with a different receiver cannot certify compatibility or safety.

## How Mixfin negotiates audio

[LG's webOS 5 media table](https://webostv.developer.lge.com/develop/specifications/video-audio-50) lists Dolby Digital and Dolby Digital Plus for relevant formats and omits TrueHD. The old “Device supports: No” label came from a fixed policy. The client has no reliable receiver probe. `canPlayType` with MP4 `mlpa` provides a container hint only.

- Automatic mode excludes TrueHD. The existing manual preference allows an experimental attempt for eligible native progressive playback. TrueHD stays out of HLS, generic HTML5 and transcode targets.
- When manually enabled, a fresh TrueHD or MLP MKV request can reconsider the original file after a conversion. Preloading checks the selected file version and multiple conversion reasons. Changing player, passthrough, channels, conversion codec or MKV remux settings invalidates stale decisions.
- An eight-channel allowance applies per eligible native TrueHD/MLP or DTS stream. Explicit user channel limits still apply. AAC and AC-3 retain automatic limits. DD+ is handled separately.
- If incomplete native metadata cannot identify the requested track, Mixfin can retry with converted audio and allow video copy. The retry preserves position, audio and subtitles. Changing the source or track allows a new decision. The separate Starfish service can convert to AC-3 locally.
- The `[webOS audio]` diagnostic records the decision without logging the conversion URL at that point. Avoid publishing raw logs or playback links.

## Check the signal with settings unchanged

Use the same scene and existing audio setup. Start at low volume. Note the selected index and inspect the active Jellyfin session from a computer. Record the server output codec, any conversion reason and the receiver's exact input display at the same time. Compare an available DD+ Atmos track. If the bar shows only Atmos for both, record **carrier unknown**. Stop on silence or noise. No firmware or audio module changes are needed for this comparison.

## Reproduce the client checks

The earlier negotiation revision passed 1,629 client tests including capability probes, per-codec limits, preloaded decisions, missing tracks, retries, DTS and DD+ regressions. Use the [extracted package setup](../../LUNA.md#reproduce-checks), set `LUNA_ROOT` and run the checks separately.

```sh
node --test --test-concurrency=1 tests/*.test.js
node scripts/luna-smoke.mjs --shell --truehd
node scripts/luna-smoke.mjs --shell --truehd-direct
node scripts/luna-smoke.mjs --shell --truehd --ac3-probe
node scripts/luna-smoke.mjs --shell --aac
node scripts/luna-smoke.mjs --shell --tracks
```

With synthetic MKV audio index 2 and subtitles off, automatic mode omitted direct profiles. The AC-3 probe changed the fallback offer. In the manual direct case the browser requested the original MKV. Alpha 5 package checks repeated the direct request, track selection and H.264/AAC playback. These tests inspect client decisions and requests. There is no physical HDMI output in the test harness.
