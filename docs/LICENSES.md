# หลักฐานสิทธิ์ใช้งานของทุกอย่างในเกม

ปรับปรุงล่าสุด 28 ธันวาคม 2026 ไฟล์ที่แจกให้ผู้เล่นอยู่ใน `public/` และ `src/br/ui/fonts/`
กติกา: ใช้เฉพาะของที่ทำเอง CC0 สาธารณสมบัติ หรือสัญญาที่ให้ใช้เชิงพาณิชย์ได้ ไม่ใช้ของที่ห้ามขาย (NC) หรือบังคับเปิดซอร์สตาม (SA, GPL)
ไม่มีเสียง โมเดล ภาพ หรือเพลงจาก PUBG, Special Force หรือเกมอื่น

## 1. ของที่ทำเองด้วยโค้ดในโปรเจกต์นี้
| สิ่งของ | สร้างจาก |
|---|---|
| แผนที่เกาะ ชื่อสถานที่ ถนน ชายหาด | `src/br/shared/island.ts`, `world.ts` (ไม่ได้ดึงข้อมูลแผนที่จริงมาใช้) |
| อาคาร เฟอร์นิเจอร์ ของตกแต่ง | `src/br/shared/prefabs.ts` |
| ปืน เครื่องมือ เกราะ หมวก กระเป๋า ยา ของกิน | `src/br/client/armory.ts`, `guns.ts`, `tools.ts`, `gear.ts`, `props.ts` |
| รถทุกคัน เรือหางยาว | `src/br/client/vehicles.ts` |
| เขาหินปูน น้ำ ฝน ไฟ ควัน | `karst.ts`, `materials.ts`, `stormView.ts`, `fx.ts` |
| ชุดซานต้า หมวก เครา ช่อฮอลลี่ สีปืนลูกกวาด การ์ดของขวัญ | `src/br/client/festive.ts`, `guns.ts` (`candy`), `src/br/ui/Gift.tsx` |
| ลายผ้า ป้ายร้าน ป้ายถนน แผนที่เดินเรือ | `avatar.ts`, `signs.ts`, `mapImage.ts` |
| เสียงเครื่องที่คำนวณเอง | `src/br/client/motor.ts` ใช้แทนเมื่อโหลดเสียงจริงไม่ได้ |
| ไก่ขัน เพลงรถพุ่มพวง เสียงเมนู | `src/br/client/thai.ts`, `uiSound.ts`, `audio.ts` |
| คลื่นและฟองท้ายเรือ | `src/br/client/wake.ts` |
| เสียงก้องในหมู่บ้านและในห้อง เสียงครางต่ำใต้กองไฟ | `tools/br-snd/build.py` ฟังก์ชัน `tails`, `blaze` (ใช้เสียงปืนและไฟที่อัดจริงเป็นต้นเสียง) |
| ลายวัสดุอาคารทั้ง 8 ชั้น (`struct_color*.jpg`, `struct_normal*.jpg`) | `tools/br-bake/struct_tex.py` |
| ระลอกน้ำ กอหญ้า | `tools/br-bake/bake_own.py` |
| ปูน คอนกรีต กระเบื้อง สังกะสี เหล็ก ถนน ทางดิน เปลือกและใบมะพร้าว ใบกล้วย ก้อนหิน | `tools/br-bake/bake_tex.py`, `bake.js` |
| โลโก้ ไอคอน ภาพปก (`cover.jpg` ถ่ายจากในเกม) | `src/br/ui/Logo.tsx`, `public/icon*`, ตัวเกมเอง |

## 2. ภาพพื้นผิวและต้นไม้จากคนอื่น
| ใช้ในไฟล์ | ที่มา | สัญญา | หลักฐาน | ดึงมา |
|---|---|---|---|---|
| `terrain_*.jpg` ชั้นหญ้า | ambientCG Ground037 | CC0 1.0 | https://ambientcg.com/view?id=Ground037 ผ่าน `TokisanGames/Terrain3D` (`asset_licenses.txt`) | 24 ธ.ค. 2026 |
| `terrain_*.jpg` ชั้นหน้าผา | ambientCG Rock023 | CC0 1.0 | https://ambientcg.com/view?id=Rock023 ผ่านที่เดียวกัน | 24 ธ.ค. 2026 |
| `terrain_*.jpg` ชั้นหญ้าแห้ง ใบไม้ ทราย | cc0textures.com (ชื่อเดิมของ ambientCG) | CC0 1.0 | README ของ `Zylann/godot_hterrain_demo` commit d3e2f78 ระบุที่มา | 24 ธ.ค. 2026 |
| `sky.jpg` | Table Mountain 2, HDRI Haven (ปัจจุบันคือ Poly Haven) | CC0 1.0 | https://polyhaven.com/a/table_mountain_2 และ https://polyhaven.com/license ผ่าน repo เดียวกัน | 24 ธ.ค. 2026 |
| `veg.*`, `imp_*.jpg` เปลือกและใบไม้ใหญ่ โครงต้นไม้ | EZ-Tree 1.1.0 โดย Daniel Greenheck | MIT | ไฟล์ LICENSE ใน npm `@dgreenheck/ez-tree@1.1.0` | 24 ธ.ค. 2026 |

## 3. ตัวละคร
| ใช้ในไฟล์ | ที่มา | สัญญา | หลักฐาน | ดึงมา |
|---|---|---|---|---|
| `avatar.*` รูปร่าง ใบหน้า น้ำหนักกระดูก | MakeHuman base mesh | CC0 1.0 (ข้อมูลโมเดลและผลงานที่ส่งออก) | `makehumancommunity/makehuman` commit a8bc2d5 ไฟล์ `LICENSE.ASSETS.md` | 24 ธ.ค. 2026 |
| `moves.*` ท่าเดิน วิ่ง ย่อ ว่ายน้ำ กระโดด ปา ต่อย ปีน | Quaternius, Universal Animation Library 1 และ 2 (Standard) | CC0 1.0 | https://quaternius.com/packs/universalanimationlibrary.html | 24 ธ.ค. 2026 |
| `rig.glb` | เหลือแค่ชื่อและตำแหน่งข้อต่อ 65 จุด ไม่มีโมเดล ภาพ หรือท่าทาง ชื่อข้อต่อใช้แบบแผนของ Mixamo เพื่อให้เข้ากับข้อมูลน้ำหนักของ MakeHuman | ไม่มีชิ้นงานของคนอื่นอยู่ในไฟล์ | `tools/br-bake/rig_only.py` | 25 ธ.ค. 2026 |

เสื้อผ้า ทรงผม หมวก สร้างเองทั้งหมดใน `tools/br-bake/avatar_*.py` ชุดเกราะทหารสำเร็จรูปของเดิมถูกถอดออกแล้ว

## 4. เสียงที่อัดจริง (`snd-*.bin`)
| เสียง | ที่มา | สัญญา | หลักฐาน | ดึงมา |
|---|---|---|---|---|
| ปืนทุกกระบอก | The Free Firearm Sound Library, Ben Jaszczak และทีม Still North Media | CC0 1.0 | `buddingmonkey/FreeFirearmsSFXLibrary` commit beb2f40 | 24 ธ.ค. 2026 |
| ฝีเท้า ปลอกกระสุน เสียงคน ผ้า รถ อากาศ สัตว์ | Oculus Audio Pack ใน Meta Open Sound | CC0 1.0 | `facebookincubator/Meta-open-sound` commit a35af6c | 24 ธ.ค. 2026 |
| เศษหินร่วง โคลน น้ำกระเซ็น ผู้ติดเชื้อ | ชุด CC0 ของ rubberduck และ Kenney (kenney.nl) | CC0 1.0 | `Robj1925/free-sfx-library` commit 813cc8a ไฟล์ `LICENSE-NOTES.md` | 24 ธ.ค. 2026 |
| ลม | felix.blume (freesound.org 217506 และ 711106) | CC0 1.0 | ผ่าน `rafaelmardojai/blanket` commit 88127f2 และ `funcoder/omarchy-ambient` commit 2686c86 | 24 ธ.ค. 2026 |

### ระเบิด กระสุนเฉียด กระสุนแฉลบ ฟ้าผ่า และไฟ (อยู่ใน `snd-gun.bin`, `snd-hit.bin`, `snd-amb.bin`)
เปิดหน้าสัญญาของทุกไฟล์แล้วเมื่อ 28 ธ.ค. 2026 ไฟล์ที่ตัดแล้วดึงผ่าน repo ที่ระบุ: G = `AnthonE/Gates` bdc4be9f (MIT) T = `bghryct/TacticalCommand` eb903fc5 (ใช้เฉพาะท่อนที่ตัดจากไฟล์ต้นทางไฟล์เดียว สัญญาตามผู้อัด)

| ใช้กับ | ที่มา | สัญญา | หลักฐาน | ผ่าน |
|---|---|---|---|---|
| ระเบิด และเสียงก้องของภูเขา | Dynamite explosion in the mountain โดย felix.blume | CC0 1.0 | https://freesound.org/people/felix.blume/sounds/251401/ | G |
| ระเบิด (รื้อโรงงานอิฐ) | merrimack-st-demolition โดย alienistcog | CC0 1.0 | https://freesound.org/people/alienistcog/sounds/125937/ | G |
| ระเบิด (รื้อปล่องโรงไฟฟ้า) | czestochowa zawodzie power plant chimney detonation โดย julujanus | CC0 1.0 | https://freesound.org/people/julujanus/sounds/768370/ | G |
| ระเบิด ทีเอ็นที 4 กก. | Explosion with debris, authentic โดย sidohzen | CC0 1.0 | https://freesound.org/s/165808/ | T |
| **ระเบิดใกล้ มีหินปลิว (ต้องให้เครดิต)** | Nearby explosion with debris โดย juskiddink | **CC BY 4.0** | https://freesound.org/s/108641/ | T |
| **ระเบิดระยะกลาง (ต้องให้เครดิต)** | Ammus, osumia maahan, rapinaa โดย YleArkisto | **CC BY 4.0** | https://freesound.org/s/258206/ | T |
| **กระสุนแฉลบ (ต้องให้เครดิต)** | Kimmokkeita / Ricochets โดย YleArkisto | **CC BY 4.0** | https://freesound.org/s/401921/ | T |
| กระสุนเฉียดหัว | SSE Library: BULLETS คลังเสียงของ USC Cinema / Sunset Editorial | CC0 1.0 | https://archive.org/details/SSE_Library_BULLETS | G |
| เศษอิฐหินร่วงหลังระเบิด | Big falling debris และ Fall debris โดย xkeril | CC0 1.0 | https://freesound.org/people/xkeril/sounds/703247/ และ 703248 | G |
| ฟ้าผ่า | Thunder 3 ไฟล์ โดย TRP | CC0 1.0 | https://freesound.org/people/TRP/sounds/567945/ , 717907 และ 717888 | G |
| ไฟไหม้ | fire ambience, flames, crackles โดย ahriik | CC0 1.0 | https://freesound.org/people/ahriik/sounds/508110/ | G |

เสียงแหวกอากาศของกระสุนเร็วกว่าเสียง และเสียงก้องจากแนวป่า ตัดจาก The Free Firearm Sound Library ชุดเดียวกับปืน
ดูแล้วไม่ใช้: freesound 165911 (เสียงคนทำปากแล้วยืด) 609587 และ 156500 (สังเคราะห์) 320788, 324277, 148840 (ไม่บอกว่าอัดจากไหน) 30932 (เสียงจำลอง) 423711 (ชื่อว่าป่าเขตร้อน แต่อัดที่เนเธอร์แลนด์)

### เครื่องยนต์ แตร และน้ำข้างเรือ (`snd-mot.bin` สร้างด้วย `tools/br-snd/motor.py`)
เปิดหน้าสัญญาของทุกไฟล์แล้วเมื่อ 28 ธ.ค. 2026 ไฟล์ดึงผ่าน repo ที่ระบุ: M = `bendyline/molen` ee680d55 (ทั้งชุดอุทิศเป็น CC0), H = `KartikLabhshetwar/honk-saigon` 71c7817 (Apache 2.0 เสียงเป็น CC0), E = `karolpiczak/ESC-50` (ใช้เฉพาะไฟล์ที่ผู้อัดให้ CC0 หรือ CC BY ตามหน้าต้นทาง ไม่ได้ใช้ตัวชุดข้อมูล), W = `brandocalricia/TOW-MASTERS` 8e5d9f2 (ท่อน 4 วินาทีที่ตัดจากไฟล์ต้นทางไฟล์เดียว)

| ใช้กับ | ที่มา | สัญญา | หลักฐาน | ผ่าน |
|---|---|---|---|---|
| มอเตอร์ไซค์ และซาเล้งตอนเดินเบา | Suzuki_Gixxer_150cc โดย Singular_Estudio | CC0 1.0 | https://freesound.org/people/Singular_Estudio/sounds/510227/ | H |
| มอเตอร์ไซค์ และซาเล้งรอบสูง | Single Cylinder Motorcycle โดย richwise | CC0 1.0 | https://freesound.org/people/richwise/sounds/361407/ | H |
| ซาเล้ง | Jerry Honda 125 slow follow & ride off โดย 3bagbrew | CC0 1.0 | https://freesound.org/people/3bagbrew/sounds/574325/ | H |
| เสียงสตาร์ตเท้า | Jerry Honda 125 Kickstart & ride off โดย 3bagbrew | CC0 1.0 | https://freesound.org/people/3bagbrew/sounds/574322/ | H |
| ตุ๊กตุ๊กรอบต่ำ อัดบนตุ๊กตุ๊กในไทย | Thailand tuk tuk motorcycle taxi on board โดย kyles | CC0 1.0 | https://freesound.org/people/kyles/sounds/177755/ | M |
| ตุ๊กตุ๊กรอบกลาง | Vespa Driving โดย derjuli | CC0 1.0 | https://freesound.org/people/derjuli/sounds/448130/ | H |
| ตุ๊กตุ๊กรอบสูง | kinetic honda โดย rsn267 | CC0 1.0 | https://freesound.org/people/rsn267/sounds/277266/ | H |
| กระบะเดินเบา | engine idle van diesel exhaust โดย kyles | CC0 1.0 | https://freesound.org/people/kyles/sounds/453995/ | M |
| กระบะรอบต่ำ | Diesel-drive2 โดย fastson | CC0 1.0 | https://freesound.org/people/fastson/sounds/243773/ | E |
| สองแถวและรถพุ่มพวงเดินเบา | school bus old rattly idle โดย kyles | CC0 1.0 | https://freesound.org/people/kyles/sounds/450808/ | M |
| กระบะ สองแถว รถพุ่มพวง รอบกลางถึงสูง | Diesel bus pulling away โดย pnwheeler | CC0 1.0 | https://freesound.org/people/pnwheeler/sounds/831721/ | M |
| เรือหางยาวทุกรอบ อัดบนเรือในคลองกรุงเทพ | Long-tail boat โดย zachrau | CC0 1.0 | https://freesound.org/s/232437/ | W |
| **ผสมเพิ่มในเรือหางยาวรอบต่ำ (ต้องให้เครดิต)** | samurai_tailpipe โดย tim.kahn (Corsica_S) | **CC BY 4.0** | https://freesound.org/people/Corsica_S/sounds/106015/ | E |
| ผสมเพิ่มในเรือหางยาวรอบสูง | outboard motor boat onboard high speed โดย kyles | CC0 1.0 | https://freesound.org/people/kyles/sounds/637744/ | M |
| น้ำข้างเรือ | Sailing boat, bow wave โดย Pfannkuchn | CC0 1.0 | https://freesound.org/people/Pfannkuchn/sounds/360631/ | M |
| แตรกระบะ | Recent Car Horn #2 โดย Denis Chardonnet | CC0 | https://bigsoundbank.com/recent-car-horn-2-s0258.html | M |
| แตรสองแถว | Recent Car Horn #7 โดย Joseph Sardin | CC0 | https://bigsoundbank.com/recent-car-horn-7-s0969.html | M |
| แตรตุ๊กตุ๊ก | Car horn #4 โดย Denis Chardonnet | CC0 | https://bigsoundbank.com/car-horn-4-s0260.html | M |
| แตรมอเตอร์ไซค์ | simson klakson โดย 13FPanska_Mikova_Adela | CC0 1.0 | https://freesound.org/people/13FPanska_Mikova_Adela/sounds/378351/ | M |
| แตรซาเล้ง | jawa klakson โดย 13FPanska_Mikova_Adela | CC0 1.0 | https://freesound.org/people/13FPanska_Mikova_Adela/sounds/378336/ | M |

CC BY 4.0 ต้องบอกชื่อผู้อัด สัญญา และว่าแก้อะไร เกมบอกไว้ใน `snd-credits.txt` ซึ่งเปิดได้จาก ตั้งค่า > เสียง > เครดิตเสียง ห้ามเอาลิงก์นี้ออกตราบที่ยังใช้ไฟล์ CC BY ข้างบน
ตัดออกเพราะที่มาไม่ชัด: engine2_up (freesound 186962 ตัดมาจากไฟล์คนอื่นที่ไม่บอกชื่อ) และ Kèn Xe Xưa Ngắn (615566 ตัดมาจากไฟล์ของคนอื่น)

ก่อนหน้านี้มีเสียงระเบิด กระสุนแฉลบ ไฟ และลมหนาวบางส่วนจากเกมเปิดซอร์ส Warfork กับ Red Eclipse แม้จะเป็น CC0 ก็ถอดออกแล้วเมื่อ 25 ธ.ค. 2026 ตามกติกาว่าไม่ใช้เสียงจากเกมอื่น repo ที่ระบุข้างบนใช้เป็นแค่ที่ดึงไฟล์ของผู้อัด ไม่ได้เอาเสียงที่เกมนั้นทำขึ้นเอง
วิธีผสมเสียงอยู่ใน `tools/br-snd/build.py` และ `fetch.sh` รายชื่อผู้อัดแนบไปกับเกมที่ `public/assets/br/snd-credits.txt`

## 5. ฟอนต์
| ฟอนต์ | ใช้กับ | สัญญา | หลักฐาน |
|---|---|---|---|
| Pattaya, Cadson Demak | หัวข้อ โลโก้ ป้ายร้าน | SIL Open Font License 1.1 | `src/br/ui/fonts/OFL-Pattaya.txt` จาก npm `@fontsource/pattaya@5.3.1` |
| Mitr, Cadson Demak | ข้อความทั่วไป ป้ายถนน แผนที่ | SIL Open Font License 1.1 | `src/br/ui/fonts/OFL-Mitr.txt` จาก npm `@fontsource/mitr@5.3.1` |

OFL ให้ใช้ในงานขายได้ ฝังในเกมได้ ห้ามขายไฟล์ฟอนต์เดี่ยวๆ และต้องแนบข้อความสัญญาไว้ด้วย

## 6. ไลบรารีที่ติดไปกับเกม
| แพ็กเกจ | รุ่น | สัญญา |
|---|---|---|
| three | 0.187.0 | MIT |
| react, react-dom | 19.3.1 | MIT |
| postprocessing | 6.39.6 | Zlib |
| n8ao | 2.1.2 | CC0 1.0 |
| motion | 12.43.0 | MIT |
| lucide-react (ไอคอนปุ่ม) | 0.546.0 | ISC |
| qrcode-generator | 2.0.4 | MIT |
| socket.io, socket.io-client | 4.8.4 | MIT |
| express | 4.22.3 | MIT |
| dotenv | 17.4.2 | BSD 2-Clause |
| @google/genai | 2.32.0 | Apache 2.0 |

## ก่อนเพิ่มของใหม่
1. เปิดหน้าสัญญาของไฟล์นั้นจริงๆ ถ้าไม่มีหน้าให้ดูหรือเขียนว่า NC, SA, GPL ให้ข้าม
2. เพิ่มแถวในไฟล์นี้ก่อนใส่ไฟล์ลง `public/` พร้อมลิงก์และวันที่
3. ห้ามใช้ชื่อยี่ห้อจริง ตรากากบาทแดง ตราตำรวจจริง และชื่อหรือแฮชแท็กของเกมอื่น
