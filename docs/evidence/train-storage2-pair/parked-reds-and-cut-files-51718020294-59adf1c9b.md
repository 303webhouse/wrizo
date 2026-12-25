### parked leg - NOT CLEAN

69/71 files OK; 6 shards; 4548s of file time.

| file | Actions verdict | full output (artifact `pair-merged`) |
|---|---|---|
| boundary-dec3.mjs | FAIL: ROWS-SHADOW VERIFY: PASS (105 renders checked, shadow == DOM on every one) ;; BOUNDARY-DEC3 PARKED: PASS (0 records) - a new file; it parks  | `failed/parked/boundary-dec3.mjs.parked.txt` |
| item85c.mjs | FAIL: "name": "PARKED (was \"S1: the seven new seed fields ... a createdAt/updatedAt that DIFFER\") — the SAME seed, with the verdict storage actu | `failed/parked/item85c.mjs.parked.txt` |



## The two red lines

- `boundary-dec3` W4: "This part could not be drawn. Your words are saved." shown while both stores refuse the write. The app's, small; Fable: ship over it (mended in L117).
- `item85c` parked S2: `{"raw":false,"seam":true}`. The parked copy of the experiment that writes a row to the old key while the app runs. After the move the app takes such a row in at its next boot, not while running; `item-storage-s2` "BETWEEN THE BOOTS" checks that and is green. A check behind the move, not the app.
