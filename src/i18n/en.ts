/** Thai source text | English. `{0}` stands for a value, a trailing `*` matches the rest of a long sentence. */
const LINES = `
แดดบ่าย|Clear
แดดเย็น|Golden hour
หมอกเช้า|Mist
ฝนตก|Rain
ปืนกลมือ|Submachine gun
ลูกซอง|Shotgun
ปืนพก|Pistol
กระสุน 5.56|5.56 mm ammo
กระสุน 7.62|7.62 mm ammo
กระสุน 9 มม.|9 mm ammo
กระสุนลูกซอง|12 gauge shells
ระเบิดควัน|Smoke grenade
ปลอกเก็บเสียง|Suppressor
ปลอกลดแรงดีด|Compensator
ด้ามจับหน้า|Foregrip
ตามมา|Follow me
ขอความช่วยเหลือ|I need help
ศัตรูอยู่ใกล้|Enemies nearby
รับทราบ|Copy that
กระเป๋าเต็ม|Not enough space
ของในเป้มากเกินกว่าจะถอด|Too much in the pack to take it off
เลือดเต็มแล้ว|Health is already full
กระบะ|Pickup
ซาเล้ง|Sidecar bike
เรือหางยาว|Longtail boat
ทิ้ง {0}|Drop {0}
ทิ้ง|Drop
แตะเพื่อใช้|Tap to use
คลิกเพื่อใช้|Click to use
หมวก|Helmet
เกราะ|Vest
เป้|Pack
กระเป๋า|Backpack
ลากเพื่อย้ายหรือทิ้ง กด Shift ค้างเพื่อแบ่งครึ่ง|Drag to move or drop. Hold Shift for half
ปิด|Off
ปิด ({0})|Close ({0})
กล้อง|Scope
ปลายกระบอก|Muzzle
แม็กกาซีน|Magazine
ด้ามจับ|Grip
14:20 น.|14:20
17:45 น.|17:45
06:10 น.|06:10
15:30 น.|15:30
หมอบในหญ้าทำให้บอท*|Lying prone in grass makes you much harder to spot
กระสุนมีเวลาเดินทางและตก*|Bullets take time to arrive and drop with distance. Lead far targets and aim higher
กด Shift ค้างตอนเล็งกล้อง*|Hold Shift while scoped to hold your breath and steady the gun
เล่นเป็นทีม ถ้าเพื่อนล้ม*|If a teammate goes down, hold F next to them for 7 seconds to revive
กางแผนที่|Unfolding the map
เครื่องเริ่มทำงานหนัก แมตช์หน้าจะลดกราฟิกให้อัตโนมัติ|Your device is struggling. Graphics will be lowered for the next match
ตั้งแสงและเงา|Setting light and shadow
เปิดเกมไม่สำเร็จ|The game could not start
{0} คน{1}|{0} players{1}
{0} ทีม|{0} squads
{0} คน|{0} players
{0} คน {1} ทีม|{0} players, {1} squads
กำลังช่วยเพื่อน อย่าขยับ|Reviving. Stay still
กำลังใช้{0}|Using {0}
เริ่มเลย|Start now
ชวนเพื่อน|Invite friends
กำลังดู|Watching
กำจัดไป {0} คน|{0} kills
รอบหน้าหาที่กำบังก่อนยิง|Next time, find cover before you shoot
คลิกเพื่อควบคุมตัวละคร|Click to take control
ตั้งค่า|Settings
หยุดพัก|Paused
กลับ|Back
แมตช์ยังเดินต่อ หาที่กำบังก่อนเปิดหน้านี้|The match goes on. Find cover before opening this
หมุนเครื่องเป็นแนวนอนเพื่อเล่น|Turn your phone sideways to play
พร้อม|Ready
ออนไลน์ เหลือทีมเดียวคือชนะ|Online. Last squad standing wins
{0} กับบอท{1}|{0}, bots: {1}
ทีม 4 คน|Squad
ระดับง่าย|Easy
ระดับกลาง|Normal
ระดับยาก|Hard
สัญญาณหลุด กำลังต่อใหม่|Connection lost. Reconnecting
ตัวละครยังยืนอยู่ที่เดิม ระบบเก็บที่ไว้ให้ 45 วินาที|Your character is still standing there. Your place is held for 45 seconds
การ์ดจอหยุดทำงานชั่วคราว|The graphics card stopped responding
โหลดหน้าใหม่แล้วกดเล่นออนไลน์*|Reload and press Play online within 45 seconds to return to where you stood
โหลดหน้าใหม่เพื่อเล่นต่อ*|Reload to continue. If this happens often, lower the graphics one step
ลองเข้าใหม่อีกครั้ง หรือเล่นกับบอท*|Try again, or play with bots meanwhile. That needs no server
ลองปิดแท็บอื่น*|Close other heavy tabs and open the game again
โหลดใหม่|Reload
กลับล็อบบี้|Back to lobby
ดำด้าน|Matte black
ง่าย|Easy
กลาง|Normal
ยาก|Hard
สุ่ม|Random
ออกจากเต็มจอ|Exit full screen
เต็มจอ|Full screen
เล่นออนไลน์|Play online
เล่นกับเพื่อน|Play with friends
เล่นกับบอท|Play vs bots
เมนูหลัก|Main menu
เล่น|Play
ใส่อยู่|Wearing
ชื่อในเกม|Player name
เดี่ยว|Solo
ไปคนเดียว|Go alone
ความเก่งของบอท|Bot skill
อากาศ|Weather
รหัสห้องของเพื่อน|Friend's room code
มีรหัสห้องแล้ว พิมพ์ที่นี่|Have a room code? Type it here
เข้าห้อง|Join
กำลังเปิดห้อง|Opening room
หาแมตช์|Find match
50 คน|50 players
สูงสุด 16 คน|Up to 16
กำลังต่อเซิร์ฟเวอร์|Connecting to the server
ลงรถ|Exit
สลับที่นั่ง|Switch seat
แตร|Horn
เบรกมือ|Handbrake
ช่วย|Revive
ยิง|Fire
ยิงซ้าย|Fire left
เล็ง|Aim
กระโดด|Jump
ย่อ|Crouch
หมอบ|Prone
ระเบิด|Frag
ควัน|Smoke
รักษา|Heal
ชี้เป้า|Ping
เหนือ|N
ตอ.เหนือ|NE
ตะวันออก|E
ตอ.ใต้|SE
ใต้|S
ตต.ใต้|SW
ตะวันตก|W
ตต.เหนือ|NW
ซูมเข้า|Zoom in
ซูมออก|Zoom out
เห็นทั้งเกาะ|Whole island
ไปที่ตัวเรา|Go to me
ปิดแผนที่|Close map
ความหมายของหมุด|What the marker means
เอาหมุดออก|Remove marker
แตะแผนที่เพื่อปักหมุด ทีมเห็นทันที ใช้สองนิ้วซูม|Tap to place a marker your team sees at once. Pinch to zoom
คลิกปักหมุด คลิกขวาเอาออก ลากเพื่อเลื่อน หมุนล้อเพื่อซูม|Click to mark, right-click to remove, drag to move, wheel to zoom
ไปตรงนี้|Go here
มีของ|Loot here
ระวัง|Watch out
มีรถ|Vehicle
รวมพล|Regroup
รุ่นทดลองนี้ยังไม่เปิดร้านค้า เลือกชุดที่มีอยู่ได้เลย|The shop is closed in this trial. Pick from what you have
ม.|m
รอด|alive
ทีม|squads
กำจัด|kills
เข้าหัว|headshots
ล้ม|down
อัตโนมัติ|Auto
มือเปล่า|Unarmed
ว่าง|Empty
กม./ชม.|km/h
ระยะไกล|Long range
ประชิดตัว|Melee
คน|players
กดค้างเพื่อช่วย|Hold to revive
เอียงตัว|Lean
แผนที่|Map
คุณล้มลง|You are down
เพื่อนกำลังช่วยคุณ|A teammate is reviving you
คลานเข้าหาที่กำบัง รอเพื่อนมาช่วย|Crawl to cover and wait for help
ยอมแพ้|Give up
กด|Press
เพื่อยอมแพ้|to give up
ที่ว่างเติมด้วยบอท|Bots fill empty seats
จาก|of
ความเสียหาย|Damage
กลับห้องเพื่อน|Back to friends' room
ดูต่อ|Keep watching
เล่นต่อ|Resume
ตัวละครจะตายทันที ออกเลยไหม|Your character dies at once. Leave?
ออก|Leave
อยู่ต่อ|Stay
ออกจากแมตช์|Leave match
QR สำหรับเข้าห้อง|QR code to join
รหัสห้อง|Room code
ส่งทาง LINE|Send on LINE
คัดลอกแล้ว|Copied
คัดลอกลิงก์|Copy link
แชร์ทางอื่น|Share
คัดลอกลิงก์แล้ว|Link copied
ชวนเพื่อนเข้าทีม|Invite to your squad
เพื่อนแตะลิงก์แล้วเข้ามาแทนบอทในทีมคุณได้เลย|Friends tap the link and take over a bot on your squad
กำลังสร้างลิงก์|Creating the link
สร้างลิงก์ไม่สำเร็จ|Could not create the link
{0} ชวนคุณเข้าทีม|{0} invited you to the squad
เพื่อนชวนคุณเข้าทีม|A friend invited you
กำลังเล่นอยู่|Playing now
รออยู่ในห้อง|Waiting in the room
คุณเป็นคนแรกที่มาถึงห้องนี้|You are the first one here
ชื่อของคุณในเกม|Your player name
กำลังเข้าห้อง|Joining
เข้าห้องเพื่อน|Join friends
มีรหัสผู้เล่นเดิมอยู่แล้ว|I already have a player ID
ออกจากห้อง|Leave room
ห้องของ|Room of
เพื่อน|Friends
ย้ายมาทีมนี้|Join this squad
หัวหน้าห้อง|Host
สัญญาณหลุด|Disconnected
กำลังเล่น|In match
เชิญ {0} ออก|Remove {0}
คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย|Link copied. Send it to your friends
ชวนเพื่อน ว่างอีก {0} ที่|Invite friends, {0} seats left
เจอกับ|Against
บอทเท่านั้น|Bots only
ผู้เล่นอื่นด้วย|Other players too
กลับเข้าแมตช์|Rejoin match
เข้าไปสมทบ|Join in progress
เพื่อนอยู่ในสนามแล้ว|Friends are already in
เริ่มรอบใหม่|New round
เริ่มเกม|Start game
ไปด้วยกัน {0} คน|{0} going together
เพื่อนยังเล่นรอบนี้อยู่|Friends are still playing
รอ {0} กดเริ่ม|Waiting for {0} to start
เครดิตเสียง|Sound credits
ช่วงความดัง|Loudness range
โรงหนัง|Cinema
สมดุล|Balanced
ลำโพงมือถือ|Phone speaker
โรงหนัง: เสียงเบาเบาจริง ระเบิดดังจริง เหมาะกับหูฟังหรือลำโพงดีๆ สมดุล: ได้ยินเสียงเบาชัดขึ้นเมื่ออยู่ในที่มีเสียงรบกวน ลำโพงมือถือ: เสียงใกล้เคียงกันที่สุด และทำเสียงทุ้มให้ลำโพงเล็กเล่นได้|Cinema: quiet is quiet and a blast is a blast, for headphones or good speakers. Balanced: quiet sounds stay clear in a noisy place. Phone speaker: everything closer in level, with bass a small speaker can play
ชื่อผู้อัดเสียงจริงที่ใช้ในเกม|The people who recorded the sounds in the game
เปิดดู|Open
เตรียมเกม {0}%|Preparing {0}%
พร้อมแล้ว ที่ว่างในทีมเติมด้วยบอท|Ready. Bots fill the empty seats
พบแมตช์แล้ว|Match found
กำลังหาแมตช์|Finding a match
ผู้เล่นในแมตช์นี้|players in this match
ผู้เล่นจริง ที่เหลือเป็นบอท|real player, the rest are bots
{0} คนอยู่ในคิวเดียวกัน|{0} in the same queue
รอผู้เล่นคนอื่นเข้าคิว|Waiting for other players
กำลังต่อคิว|Joining the queue
บอท|Bots
กำลังหา|Searching
ออกจากคิว|Leave queue
ถ้าคนไม่ครบ แมตช์จะเริ่มเองแล้วเติมที่ว่างด้วยบอท|If the match does not fill up, it starts anyway with bots in the empty seats
ต่ำ|Low
สูง|High
สูงสุด|Ultra
เลือกให้ตามการ์ดจอ*|Chosen for your graphics card and remembered. If the game slows down, resolution drops while you play
เบาที่สุด เหมาะกับมือถือ*|Lightest. For phones and laptops without a graphics card. No bloom or ambient occlusion
เงาคมขึ้น มีหมอกตามระยะ*|Sharper shadows, distance haze and bloom. Half-size textures
พื้นผิวเต็มขนาด*|Full textures, ambient occlusion, detailed grass and trees further out. GTX 1060 or better
ทุกอย่างเต็มที่*|Everything on, 4 shadow layers and the longest view. RTX 3060 or better
ภาพ|Graphics
การเล็ง|Aiming
ปุ่มลัด|Controls
เสียง|Sound
หน้าจอ|Interface
มีผลเมื่อเริ่มแมตช์ถัดไป|Applies from the next match
หมวดการตั้งค่า|Settings sections
คืนค่าเดิมของหน้านี้|Reset this page
คุณภาพ|Quality
ระดับภาพ|Graphics preset
ความละเอียดภาพ|Resolution scale
อัตโนมัติจะปรับขึ้นลงเอง*|Auto moves up and down to stay smooth. A fixed value stays sharp but may drop frames during explosions
มุมมองกว้าง|Field of view
ค่ามากเห็นด้านข้างกว้างขึ้น*|Higher shows more to the sides, but the centre looks smaller
ความรู้สึกในสนามรบ|Battlefield feel
เอฟเฟกต์เลนส์|Lens effects
เม็ดฟิล์ม สีเหลื่อม*|Film grain, edge fringing, raindrops and blur near blasts. Set 0 for the cleanest picture
แรงสั่นของกล้อง|Camera shake
กล้องสะเทือนจากระเบิด*|Shake from blasts, falls and crashes. Lower it if you get motion sick
ฉากสามมิติในเมนู|3D scene in menus
แสดงเกาะจริงหลังเมนู*|Shows the real island behind menus. Auto turns it off on phones and slow devices to save battery
เปิด|On
การลากมุมมอง|Look
เมาส์|Mouse
ความไวการลาก|Drag sensitivity
ความเร็วหมุนกล้องเมื่อลากนิ้ว*|Camera speed when dragging on the right side of the screen
ความไวเมาส์|Mouse sensitivity
ความเร็วหมุนกล้องตอนไม่ได้เล็ง*|Camera speed from the hip. Lower it if you overshoot targets
ความไวตอนเล็ง|Aiming sensitivity
คูณกับความไวปกติ*|Multiplies the normal sensitivity while aiming. Below 1 is steadier
กลับแกนแนวตั้ง|Invert vertical look
เลื่อนขึ้นแล้วกล้องก้มลง*|Moving up looks down, like a flight stick
อ่านค่าจากเมาส์โดยตรง|Raw mouse input
แม่นกว่าเพราะไม่ผ่านการเร่งเมาส์*|More precise: skips Windows mouse acceleration. Turn it off if the view stutters or will not turn. Applies when you return to the match
เบราว์เซอร์นี้ล็อกเมาส์ไว้ในเกมไม่ได้*|This browser cannot hold the mouse in the game. Push against the edge of the screen to keep turning
กดค้าง: ปล่อยเมาส์ขวา*|Hold: aim while the right button is down. Toggle: click to aim, click again to stop
กดครั้งเดียว|Toggle
กดค้าง|Hold
วิ่งเร็วเอง|Auto sprint
วิ่งเต็มฝีเท้าทุกครั้ง*|Always sprint when moving forward. Your footsteps carry further
เคลื่อนที่|Movement
ต่อสู้และรักษา|Combat and healing
อื่นๆ|Other
คลิกแล้วกดปุ่มใหม่*|Click, then press the new key. If it is taken, the two swap. Esc cancels
ปุ่มเดิม:|Default:
กดปุ่มใหม่|Press a key
ระดับเสียง|Volume
เสียงรวม|Master
ความดังของทุกอย่าง|Loudness of everything
ปืนและระเบิด|Weapons and blasts
เสียงยิง กระสุนกระทบ*|Shots, impacts, explosions and footsteps
บรรยากาศ|Ambience
ลม ทะเล นก ฝน และเครื่องยนต์|Wind, sea, birds, rain and engines
เมนูและปุ่ม|Menu sounds
เสียงกดปุ่มและเสียงแจ้งเตือน|Button clicks and alerts
ดนตรีในเมนู|Menu music
ดนตรีประกอบในหน้าหลัก*|Music in the main menu and friend rooms. Never during a match
เสียงยิงโดน|Hit sound
เสียงสั้นๆ เมื่อกระสุนโดนตัวศัตรู|A short tick when your bullet hits an enemy
เป้าเล็ง|Crosshair
รูปแบบเป้า|Crosshair style
เป้าที่ใช้ตอนไม่ได้เล็ง*|Shown when not aiming. It spreads while running or firing
กากบาท|Cross
ตัว T|T shape
วงกลม|Circle
จุดเดียว|Dot
สีเป้า|Crosshair colour
เลือกสีที่ตัดกับหญ้า*|Pick what stands out most against grass and sand
ขนาดเป้า|Crosshair size
ความยาวของเส้นเป้า|Length of the lines
ข้อมูลบนจอ|On-screen info
ขนาดตัวหนังสือ|Text size
ขยายหรือย่อข้อมูลรอบจอทั้งหมด|Scales everything around the screen
ความเข้มของข้อมูล|HUD opacity
ลดลงเพื่อให้เห็นสนามรบมากขึ้น|Lower it to see more of the battlefield
ขนาดแผนที่ย่อ|Minimap size
แผนที่มุมจอ กดแผนที่ใหญ่ได้ตลอดเวลา|The map in the corner. The full map is always one key away
เข็มทิศ|Compass
แถบทิศด้านบนของจอ*|The bar at the top, for calling out enemies
รายงานการกำจัด|Kill feed
รายชื่อคนที่ล้มและตายที่มุมขวาบน|Who went down, in the top right corner
ตัวเลขความเสียหาย|Damage numbers
แสดงดาเมจที่ทำได้*|Shows damage next to the target on every hit
FPS และปิง|FPS and ping
ตัวเลขเล็กมุมซ้ายบน|Small numbers in the top left corner
คำแนะนำปุ่ม|Key hints
รายการปุ่มลัดระหว่างเล่น*|Shortcuts shown during play. Turn off once you know them
ขนาดปุ่มบนจอ|Touch button size
ขนาดปุ่มยิง เล็ง และกระโดด|Size of fire, aim and jump
ชี้ที่รายการเพื่อดูว่ามันเปลี่ยนอะไร*|Point at a setting to see what it does. Everything is saved on this device at once
ลองปรับทีละนิดแล้วเข้าไปยิงจริง*|Change a little, then try it in a fight. A good value turns you around in one swipe of the mouse
ทุกปุ่มเปลี่ยนได้ ยกเว้น Ctrl*|Every key can change except Ctrl, because Ctrl+W closes the tab mid-match
ใส่หูฟังแล้วจะบอกทิศ*|With headphones you can tell where footsteps and shots come from far better than with speakers
จัดข้อมูลบนจอให้พอดี*|Fit the on-screen information to how you play
เครื่องนี้เหมาะกับ|Best for this device:
ไม่ทราบ|Unknown
จอ|Display
ภาษา|Language
ภาษาของเมนู ข้อความในเกม และชื่อสิ่งของ|Language of menus, messages and item names
{0} ก่อนหน้า|Previous {0}
{0} ถัดไป|Next {0}
กำลังรอ {0} โหลดเกม|Waiting for {0} to load
เปิดเกมนี้จากอีกหน้าต่างแล้ว|The game was opened in another window
เข้าห้องถี่เกินไป รอสักครู่แล้วลองใหม่|Too many joins. Wait a moment and try again
กรุณาเข้าสู่ระบบก่อนเล่นออนไลน์|Sign in to play online
หลุดนานเกินไป แมตช์นี้ปล่อยที่ของคุณแล้ว|You were gone too long and your seat was given up
รอหัวหน้าห้องกดเริ่มรอบใหม่|Waiting for the host to start a new round
รอบนี้คุณเล่นไปแล้ว รอรอบหน้าได้เลย|You already played this round. Wait for the next one
รอบนี้ไม่มีที่ว่างแล้ว รอรอบหน้าได้เลย|No seats left this round. Wait for the next one
{0} เข้ามาร่วมทีมแล้ว|{0} joined your squad
ห้องเต็มแล้ว ({0} คน)|The room is full ({0})
{0} ออกจากห้อง|{0} left the room
{0} เข้ามาแล้ว|{0} joined
{0} หลุดออกจากห้อง|{0} lost connection
สร้างห้องถี่เกินไป รอสักครู่|Too many rooms. Wait a moment
กรุณาตั้งชื่อก่อนชวนเพื่อน|Choose a name before inviting friends
ห้องเต็มทั้งเซิร์ฟเวอร์ ลองใหม่อีกครั้ง|The server is full. Try again
ลองเข้าห้องถี่เกินไป รอสักครู่|Too many tries. Wait a moment
กรุณาตั้งชื่อก่อนเข้าห้อง|Choose a name before joining
รหัสห้องไม่ถูกต้อง|That room code is not valid
หัวหน้าห้องเชิญคุณออกจากห้อง|The host removed you from the room
ไม่ได้อยู่ในห้อง|You are not in a room
รอหัวหน้าห้องกดเริ่ม|Waiting for the host to start
กดถี่เกินไป รอสักครู่|Too fast. Wait a moment
ยังไม่มีใครพร้อมเล่น|Nobody is ready yet
เข้าคิวถี่เกินไป รอสักครู่แล้วลองใหม่|Queued too often. Wait a moment and try again
เข้าคิวจากอีกหน้าต่างแล้ว|You queued from another window
เข้าคิวไม่สำเร็จ|Could not join the queue
กรุณาเข้าสู่ระบบก่อน|Sign in first
กำลังเข้าห้องเพื่อน|Joining your friends
กำลังเปิดเกม...|Starting the game
รถชน|Vehicle hit
รถระเบิด|Vehicle explosion
นอกเขต|Outside the zone
{0} ล้มแล้ว ยิงซ้ำเพื่อกำจัด|{0} is down. Shoot again to finish
{0} ล้ม เข้าไปช่วยภายใน 90 วินาที|{0} is down. Revive within 90 seconds
ช่วย {0} สำเร็จ|You revived {0}
{0} ช่วยคุณลุกขึ้นแล้ว|{0} revived you
คุณ|You
ยิงได้จากกระบะหลัง กด Z เพื่อสลับที่นั่ง|Shoot from the truck bed. Press Z to switch seats
ช่วยเพื่อน|Revive
ศัตรู|Enemy
{0} ม.|{0} m
{0} กม.|{0} km
คนขับ|Driver
กลางลำ|Middle seat
พ่วงข้าง|Sidecar
เบาะหน้า|Front seat
กระบะหลัง|Truck bed
ขึ้น{0}|Get in: {0}
ขับ{0}|Drive: {0}
โหลดไฟล์ไม่สำเร็จ:|Could not load:
พื้นผิวภูมิประเทศ|Terrain
รายละเอียดพื้นดิน|Ground detail
วัสดุอาคาร|Building materials
รายละเอียดอาคาร|Building detail
ต้นไม้และหญ้า|Trees and grass
ป่าระยะไกล|Distant forest
ท้องฟ้า|Sky
ทะเล|Sea
โมเดลพืชพรรณ|Plants
ตัวละคร|Soldiers
แสงเงาในอาคาร|Indoor light
ท่าทางตัวละคร|Movement
แมตช์นี้จบแล้ว|This match is over
การเชื่อมต่อหลุด|Connection lost
ต่อเน็ตกลับไม่ทันเวลา|Could not reconnect in time
กลับเข้าแมตช์ไม่ได้|Could not return to the match
เข้าห้องไม่สำเร็จ|Could not join
เตรียมสนามรบ|Preparing the battlefield
เบราว์เซอร์นี้ไม่รองรับ WebGL2*|This browser has no WebGL2. Use a recent Chrome or Edge
{0} ชวนคุณเล่น Silent Isle: Survivors (SIS) แตะลิงก์แล้วเข้าทีมได้เลย|{0} invited you to Silent Isle: Survivors (SIS). Tap the link to join the squad
เซิร์ฟเวอร์ไม่ตอบ ลองใหม่อีกครั้ง|The server did not answer. Try again
เปิดห้องนี้จากอีกหน้าต่างแล้ว|This room was opened in another window
เริ่มเกมไม่สำเร็จ|Could not start the game
เดินหน้า|Forward
ถอยหลัง|Back
เดินซ้าย|Left
เดินขวา|Right
วิ่งเร็ว / กลั้นหายใจ|Sprint / hold breath
กระโดด / ปีน|Jump / climb
ย่อตัว|Crouch
เอียงซ้าย|Lean left
เอียงขวา|Lean right
หันมองรอบตัว|Free look
วิ่งอัตโนมัติ|Auto run
ปืนหลัก {0}|Main weapon {0}
บรรจุกระสุน|Reload
ปาระเบิดที่เลือก (กดค้างเพื่อเล็ง)|Throw (hold to aim)
เปลี่ยนชนิดระเบิด|Switch grenade
เก็บของ / ขึ้นรถ / ช่วยเพื่อน|Pick up / drive / revive
ชี้เป้าให้ทีม|Ping for the squad
ลบหมุดบนแผนที่|Clear map marker
บอกทีม: ตามมา|Radio: follow me
บอกทีม: ขอช่วย|Radio: need help
บอกทีม: เจอศัตรู|Radio: enemies
บอกทีม: รับทราบ|Radio: copy
Shift ขวา|Right Shift
Alt ขวา|Right Alt
เพื่อน{0}|Friends{0}
เพื่อน|Friends
รหัสเพื่อนของคุณ|Your friend code
คัดลอกรหัส|Copy code
คัดลอกแล้ว|Copied
ค้นหาและเพิ่มเพื่อน|Find & add friends
พิมพ์ชื่อผู้เล่น หรือรหัส WL-...|Search name or WL-... code
คำขอเป็นเพื่อน|Friend requests
รอเพื่อนตอบรับ|Pending requests
รายชื่อเพื่อน|Friends list
รับเป็นเพื่อน|Accept
ชวนเล่น|Invite
ชวนเพื่อนที่ออนไลน์|Invite online friends
ส่งแล้ว|Sent
ชวน|Invite
ออฟไลน์|Offline
เข้าทีม|Join squad
ปืนหลัก 1|Main weapon 1
โดย {0} ด้วย {1} ระยะ {2} ม.|by {0} with {1} from {2} m
กดค้างเพื่อพูดกับทีม|Hold to talk to the squad
กดค้างพูดกับทีม|Hold to talk
เปิด-ปิดไมค์ทีม|Toggle squad mic
ไมค์เปิด|Mic on
ไมค์ปิด|Mic off
กำลังขอสิทธิ์ไมค์...|Requesting mic...
ไมค์และเสียงคุยทีม|Squad mic & voice
เสียงเพื่อนในทีม|Teammate voice volume
ระดับเสียงของเพื่อนร่วมทีมที่พูดผ่านไมค์ในแมตช์ออนไลน์|Volume of teammates speaking over squad voice chat
ระดับเสียงไมค์|Microphone level
ความดังของไมโครโฟนคุณที่ส่งไปหาเพื่อนในทีม (ปรับเพิ่มได้ถึง 200% ถ้าไมค์เบา)|Your outgoing microphone gain sent to teammates (boost up to 200% for quiet mics)
พูดกับทีม|Talk to the squad
กำลังพูดกับทีม|Talking to the squad
กำลังพูด|Talking
ไมค์ถูกปิดอยู่ อนุญาตไมโครโฟนในเบราว์เซอร์ก่อน|The microphone is blocked. Allow it in your browser first
ไม่พบไมโครโฟนในเครื่องนี้|No microphone found on this device
เกิดข้อผิดพลาดที่ไม่คาดคิด|Something unexpected went wrong
เกิดข้อผิดพลาดในการแสดงผล|The screen could not be drawn
โหลดหน้าเกมใหม่|Reload the game
กำลังรอ {0}{1} โหลดเกม|Waiting for {0}{1} to load
และอีก {0} คน|and {0} more
เขียว|Green
อำพัน|Amber
ฟ้า|Blue
ขาว|White
แดง|Red
ระบบ|System
เปิดลิงก์ถี่เกินไป กรุณารอสักครู่|Too many links opened. Please wait a moment
เซสชันหมดอายุ กรุณารีเฟรชหน้า|Session expired. Please refresh the page
ห้องของ {0}|{0}'s room
รหัสผู้เล่นเดิม|Your player code
ตั้งชื่ออะไรก็ได้|Any name you like
กำลังเข้าเกม|Signing in
เข้าเกม|Play
ไม่ต้องสมัครสมาชิก|No sign-up
เริ่มใหม่ด้วยชื่อ|Start with a name instead
แรงก์|Rank
ทองแดง|Bronze
เงิน|Silver
ทอง|Gold
แพลทินัม|Platinum
เพชร|Diamond
มาสเตอร์|Master
อีก {0} แต้มขึ้นขั้นถัดไป|{0} points to the next division
ขั้นสูงสุดแล้ว รักษาอันดับไว้|Top tier. Hold your place
แต้ม|points
ซีซัน|Season
เหลืออีก {0} วัน|{0} days left
สถิติของคุณ|Your record
แมตช์|Matches
ติดกลุ่มบน|Top 20%
กำจัดต่อแมตช์|Kills per match
มากสุดในแมตช์เดียว|Most kills
ความเสียหายต่อแมตช์|Damage per match
รอดเฉลี่ย|Average survival
กำจัดทั้งหมด|Total kills
นับเฉพาะแมตช์ออนไลน์ แรงก์ขยับเมื่อเข้าคิวหาแมตช์ ห้องเพื่อนและเล่นกับบอทไม่เสียแต้ม|Online matches only. Rank moves when you queue for a match; friend rooms and bot games never cost points
อันดับซีซันนี้|This season
โหลดอันดับไม่ได้ ลองเปิดหน้านี้ใหม่|Could not load the table. Open this page again
กำลังโหลดอันดับ|Loading the table
ยังไม่มีใครเก็บแต้มซีซันนี้ ลงแมตช์แรกแล้วชื่อคุณจะอยู่บนสุด|Nobody has points this season yet. Play the first match and your name goes on top
หอบ พักหายใจก่อน|Winded, catch your breath
กลั้นหายใจ|Holding breath
กด Shift ค้างเพื่อกลั้นหายใจ|Hold Shift to steady your aim
ปืนหลัก 2|Main weapon 2
{0} {1} คน: {2}|{0}, {1} players: {2}
สลับอัตโนมัติ / ทีละนัด|Auto / single fire
แมตช์นี้เล่นมุมมองบุคคลที่ 1 ทุกคน|Everybody in this match plays in first person
สนามบังเกอร์|Bunker field
ชุดและทรงผม|Clothes and hair
สลับไหล่กล้อง (มุมมองบุคคลที่ 3)|Swap camera shoulder (third person)
สลับไหล่กล้อง|Swap shoulder
น้ำเงิน|Blue
ฝั่ง{0} 2|{0} side 2
ฝั่ง|Side:
เกรียน|Buzz cut
สั้นเสย|Swept back
รองทรง|Fade
บ๊อบ|Bob
ยาวประบ่า|Shoulder length
หางม้า|Ponytail
มวยผม|Bun
โกนหมด|Shaved
เสื้อยืดกางเกงยีนส์|Tee and jeans
กล้ามชายหาด|Beach day
ฮู้ดแดงตัวเก่ง|Lucky red hoodie
เชิ้ตลายสก็อต|Checked shirt
แจ็กเก็ตหนังสีน้ำตาล|Brown leather jacket
ไม่ใส่หมวก|No hat
หมวกแก๊ปดำ|Black cap
หมวกแก๊ปแดง|Red cap
หมวกไหมพรม|Beanie
หมวกแก๊ปทราย|Sand cap
เหล็กดำด้าน|Matte black steel
น้ำเงินเหล็ก|Steel blue
ทรายยุทธวิธี|Tactical sand
ลายเสือโคร่ง|Tiger stripe
ขาวอาร์กติก|Arctic white
คาร์บอนแดง|Red carbon
มรกตไทเทเนียม|Emerald titanium
ทองคำสลักลาย|Engraved gold
มังกรออบซิเดียน|Obsidian dragon
เล่นจบ 3 แมตช์|Finish 3 matches
กำจัดศัตรู 10 คน|Take down 10 enemies
กำจัดศัตรู 25 คน|Take down 25 enemies
ยิงหัว 3 ครั้ง|Land 3 headshots
อยู่ในสนามรวม 15 นาที|Spend 15 minutes in the field
ชนะ 1 แมตช์|Win 1 match
จู่โจม|Assault
บุกเร็ว|Rush
หนัก|Heavy
ทะลวง|Breacher
แม่นปืน|Marksman
ซุ่มยิง|Sniper
เล่นแบบออฟไลน์อยู่ ร้านค้าเปิดเมื่อต่อเซิร์ฟเวอร์|You are offline. The shop opens when the server is reachable.
เข้าสู่ระบบ|Sign in
สมัครสมาชิก|Create account
ตั้งรหัสผ่านใหม่|Set a new password
ไม่สำเร็จ ลองใหม่อีกครั้ง|That did not work. Try again.
คัดลอกแล้ว เก็บไว้ในที่ปลอดภัย|Copied. Keep it somewhere safe.
แตะที่รหัสเพื่อคัดลอก|Tap the code to copy it
รหัสผ่านใหม่|New password
รหัสผ่าน|Password
อย่างน้อย 8 ตัว|At least 8 characters
รอสักครู่|One moment
ยังไม่ได้ตั้ง|Not set
ผูกแล้ว|Linked
ยังไม่ได้ผูก|Not linked
ออกจากบัญชีบนเครื่องนี้ไหม|Sign out on this device?
ยังไม่ได้ผูกบัญชี ถ้าออกตอนนี้จะกลับมาตัวละครนี้ไม่ได้อีก|This character has no account yet. If you leave now, you cannot get it back.
บัญชี Google นี้มีตัวละครอยู่แล้ว|This Google account already has a character
a-z และ 0-9|a-z and 0-9
บัญชี Google นี้มีตัวละคร|This Google account already has the character
เลเวล|level
อยู่แล้ว จะสลับไปเล่นตัวนั้นไหม ตัวละครที่เล่นอยู่ตอนนี้จะไม่ถูกรวมเข้าไป|. Switch to it? The one you are playing now will not be merged into it.
สลับไปตัวนั้น|Switch to it
เล่นตัวเดิมต่อ|Keep this one
เก็บรหัสกู้คืนนี้ไว้|Keep this recovery code
ถ้าลืมรหัสผ่าน ใช้รหัสนี้ตั้งใหม่ได้ เราแสดงให้ดูครั้งเดียว|It lets you set a new password if you forget yours. We show it only once.
เก็บไว้แล้ว|I have saved it
เลเวล เหรียญ และชุดที่มีอยู่จะย้ายมาอยู่กับบัญชีนี้ทั้งหมด|Your level, coins and clothes all move into this account.
ชื่อผู้ใช้|Username
รหัสกู้คืน|Recovery code
มีบัญชีแล้ว เข้าสู่ระบบ|I have an account
ยังไม่มีบัญชี สมัครสมาชิก|I need an account
ลืมรหัสผ่าน|Forgot password
บัญชีของคุณ|Your account
บันทึก|Save
ตอนนี้เล่นแบบผู้เยี่ยมชม ถ้าล้างเบราว์เซอร์หรือเปลี่ยนเครื่อง เลเวลและของจะหาย สมัครสมาชิกเพื่อเก็บไว้ถาวร|You are playing as a guest. Clearing the browser or changing devices loses your level and items. Create an account to keep them.
ยังไม่ออก|Stay
ออกจากบัญชี|Sign out
ผูกกับ Google|Link Google
ผูกไว้แล้วเข้าเกมได้โดยไม่ต้องพิมพ์รหัสผ่าน|Once linked, you can sign in without typing a password.
บัญชีปลอดภัยแล้ว|Your account is safe
เข้าเล่นจากเครื่องไหนก็ได้ด้วยชื่อผู้ใช้หรือ Google|Play from any device with your username or Google.
เว็บนี้ยังไม่ได้เปิดใช้ Google|Google sign-in is not set up on this site yet
เสมอ|Draw
ฝั่งคุณชนะ|Your side wins
ฝั่งคุณแพ้|Your side loses
แดงปะทะน้ำเงิน กำจัดครบก่อนชนะ ตายแล้วเกิดใหม่|Red against Blue: first side to the goal wins, and everybody comes back
ทั้งห้องเล่นมุมมองบุคคลที่ 1|The whole room plays in first person
ทั้งห้องเล่นมุมมองบุคคลที่ 3|The whole room plays in third person
ต่อ|to
เอาตัวรอดบนเกาะ|Island survival
แดงปะทะน้ำเงิน|Red vs Blue
แดงปะทะน้ำเงิน {0} ต่อ {1}|Red vs Blue, {0} on {1}
บุคคลที่ 3|Third person
บุคคลที่ 1|First person
มุมมองบุคคลที่ 1|First person
มุมมองบุคคลที่ 3|Third person
ส่งลิงก์ให้เพื่อน แตะครั้งเดียวเข้าห้องเดียวกัน|Send a link; one tap puts friends in your room
ผู้เยี่ยมชม แตะเพื่อผูกบัญชี|Guest, tap to link
สนาม|Field
มุมมองทั้งห้อง|Camera for the room
{0} ต่อ {1}|{0} on {1}
คุณล้ม|You are down
อยู่ในฐาน เปลี่ยนได้ทันที|You are at base, so it changes at once
เริ่มใช้หลังเกิดใหม่|Used from your next return
กลับไปเล่น|Back to the fight
กลับไปเล่น ({0})|Back to the fight ({0})
กล้อง {0}x|{0}x scope
{0} เก็บคุณไป|{0} got you
กลับสนามใน|Back in
วินาที เลือกอาวุธรอบหน้าได้เลย|seconds. Pick your next weapon.
เวลาเล่น|Time played
บอทจะเล่นแทนที่คุณ ออกเลยไหม|A bot will take your place. Leave now?
เลเวลอัป ถึงเลเวล {0} รับเพิ่ม {1} เหรียญ|Level up! You reached level {0} and get {1} more coins
เหรียญ|coins
{0} เหรียญ|{0} coins
รับแล้ว|Claimed
อีก {0} EXP ถึงเลเวล {1} รับ {2} เหรียญ|{0} EXP to level {1}, which pays {2} coins
ภารกิจวันนี้|Today's jobs
รับ|Claim
แยกไปอยู่|Move to
รูปร่าง|Body
ชุด|Clothes
สีปืน|Gun finish
สีผิว|Skin
สีผม|Hair colour
สีผิว {0}|Skin {0}
สีผม {0}|Hair colour {0}
ทรงผม|Hair
ใบหน้า|Face
ใบหน้า {0}|Face {0}
ใช้กับปืนทุกกระบอกที่ถือ|Used on every gun you carry
เห็นตอนไม่ได้ใส่หมวกเกราะ|Seen while you wear no helmet
กำลังซื้อ|Buying
ซื้อ|Buy
เลเวล {0}|Level {0}
ขาดอีก {0}|{0} short
ชาย|Man
หญิง|Woman
มีแล้ว|Owned
ลากเพื่อหมุนดู|Drag to turn around
มีรหัสผู้เล่นเดิม|I have an old player code
เช่น SF-A1B2C3|For example SF-A1B2C3
เล่นเลยโดยไม่สมัคร|Play without an account
ต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่|The server is out of reach. Check your connection and try again.
เข้าเกมไม่สำเร็จ ลองใหม่อีกครั้ง|Could not get in. Try again.
ซื้อไม่สำเร็จ ลองใหม่อีกครั้ง|The purchase did not go through. Try again.
ลองถี่เกินไป รอสักครู่แล้วลองใหม่|Too many tries. Wait a moment and try again.
รหัสนี้ผูกกับอีกเครื่องแล้ว สมัครสมาชิกจากเครื่องเดิม แล้วเข้าสู่ระบบที่นี่ได้เลย|This code belongs to another device. Create an account there, then sign in here.
ไม่พบบัญชีนี้ ตรวจตัวสะกดอีกครั้ง หรือเริ่มใหม่ด้วยชื่อ|No such account. Check the spelling, or start fresh with a name.
ชื่อผู้ใช้ต้องเป็น a-z 0-9 ยาว 3 ถึง 20 ตัว|A username is 3 to 20 characters from a-z and 0-9.
รหัสผ่านต้องยาวอย่างน้อย 8 ตัว|A password needs at least 8 characters.
รหัสผ่านนี้เดาง่ายเกินไป|That password is too easy to guess.
ชื่อผู้ใช้นี้มีคนใช้แล้ว|That username is taken.
บัญชีนี้มีชื่อผู้ใช้อยู่แล้ว|This account already has a username.
ใส่รหัสผิดหลายครั้ง รอ 15 นาทีแล้วลองใหม่|Too many wrong passwords. Wait 15 minutes and try again.
ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง|Wrong username or password.
ชื่อผู้ใช้หรือรหัสกู้คืนไม่ถูกต้อง|Wrong username or recovery code.
ยังไม่ได้เปิดใช้การเข้าสู่ระบบด้วย Google|Google sign-in is not set up yet.
Google ยืนยันตัวตนไม่สำเร็จ ลองใหม่อีกครั้ง|Google could not confirm it is you. Try again.
บัญชีนี้ผูกกับ Google อื่นอยู่แล้ว|This account is linked to another Google account.
เซสชันหมดอายุ เข้าสู่ระบบอีกครั้ง|Your session ended. Sign in again.
ไม่พบของชิ้นนี้ในร้าน|That item is not in the shop.
ภารกิจนี้ยังไม่ครบ|That job is not finished yet.
ต้องเลเวล {0} ก่อน|You need level {0} first.
เหรียญไม่พอ ขาดอีก {0}|Not enough coins, {0} short.
สนามเต็มแล้ว รอรอบหน้าได้เลย|The field is full. Wait for the next round.
สนามเต็มแล้ว เข้าคิวใหม่ได้เลย|The field is full. Join the queue again.
ตัวช่วย|Help
ช่วยเล็ง|Aim help
กล้องหมุนช้าลงเมื่อเป้าใกล้ศัตรู และขยับตามเขาเบา ๆ ไม่ล็อกเป้าให้|The view slows down near an enemy and gently goes along with him. It never locks on.
ยิงให้เอง|Fire by itself
ปืนลั่นเองเมื่อเป้าทาบตัวศัตรูในระยะหวังผล ไรเฟิลซุ่มยิงต้องเล็งก่อน บนเกาะควรปิดไว้ถ้าอยากซุ่มเงียบ|The gun fires once the sights are on an enemy in range. Sniper rifles must be aimed first. Turn it off on the island if you want to stay quiet.
เฉพาะสนามบังเกอร์|Bunker field only
ทุกสนาม|Everywhere
เก็บของให้เอง|Pick up by itself
เดินผ่านแล้วหยิบกระสุนของปืนที่ถือ ยา และเกราะที่ดีกว่าเดิม|Takes ammo for your guns, medicine and better armour as you walk past
หมวกใส่เล่น|Hats
ชายหรือหญิง|Man or woman
ด่าน {0}: {1}|Stage {0}: {1}
ผ่านด่าน {0} แล้ว|Stage {0} cleared
ได้กล่องยาแล้ว|Medicine box found
เครื่องปั่นไฟติดแล้ว|Generator running
มรสุมกำลังเข้า|Monsoon moving in:
รถพุ่มพวงจอดแล้วที่|The grocery truck has stopped at
ถึงฝั่งแล้ว รีบหาของก่อนคนอื่น|Ashore. Find gear before the others do
เมืองมรณะ|Dead Town
เครื่องปั่นไฟ|Generator
กล่องยา|Medicine box
วิทยุ|Radio
จุดอพยพ|Evacuation point
รังเชื้อ|Nest
{0} {1} ม.|{0} {1} m
น|N
มือเปล่า หรืออาวุธประชิด|Bare hands or a tool
กินดื่ม (หมูปิ้ง น้ำมะพร้าว)|Eat or drink (grilled pork, coconut water)
ผ้าก๊อซ|Gauze
กล่องยาสามัญ|First-aid box
ดมยาดม|Use the inhaler
ซ่อมเกราะด้วยเทปผ้า|Mend armour with cloth tape
{0} {1} กม.|{0} {1} km
กลางคืน|Night
ม่อฮ่อมชาวสวน|Farmer's indigo shirt
ช่างซ่อมรถ|Car mechanic
ชาวประมง|Fisherman
ช่างไฟฟ้า|Electrician
ยามกะดึก|Night watchman
คนกรีดยาง|Rubber tapper
เสื้อลายดอก|Flower shirt
พ่อครัวแม่ครัว|Cook
ไรเดอร์นีออน|Neon rider
นักแข่งเรือหางยาว|Long-tail racer
หัวหน้าคนงานก่อสร้าง|Site foreman
นักร้องลูกทุ่งดำทอง|Country singer, black and gold
แจ็กเก็ตผ้าขาวม้า|Checked-cloth jacket
อาสากู้ภัย|Rescue volunteer
ชุดกันเชื้อ|Protective suit
คนเฝ้าเมืองยามดึก|Late-night town guard
ผู้รอดคนสุดท้าย|Last survivor
ผ้าขาวม้าโพกหัว|Checked headcloth
งอบใบลาน|Palm-leaf farmer's hat
หมวกปีกออกทะเล|Wide-brimmed sea hat
ไหมพรมกู้ภัย|Rescue beanie
ผ้าขาวม้ายามดึก|Midnight headcloth
กระดูกแกะลาย|Carved bone
เส้นเลือดพิษ|Toxic veins
ถ่านแดงราตรี|Night embers
ผู้ติดเชื้อ|Infected
ตัววิ่ง|Runner
ตัวบวม|Bloater
ยักษ์คลั่ง|Raging giant
จอมทัพเน่า|Rotten warlord
ถนนสายแรก|First street
กำจัดผู้ติดเชื้อให้ครบ|Take down every infected
เปิดไฟเมือง|Lights on
ยืนคุมเครื่องปั่นไฟให้ติดครบทุกเครื่อง|Stand by the generators until all of them run
ตามหายา|Find the medicine
เก็บกล่องยาที่ซ่อนอยู่ในตึก|Collect the medicine boxes hidden in the buildings
รักษาวิทยุ|Hold the radio
อยู่ในวงและต้านไว้จนส่งสัญญาณเสร็จ|Stay in the ring and hold out until the signal is sent
ล่ายักษ์|Giant hunt
ล้มยักษ์คลั่งให้ครบสามตัว|Bring down three raging giants
เผารัง|Burn the nests
ทำลายรังเชื้อให้หมด มันปล่อยตัววิ่งออกมาเรื่อยๆ|Destroy every nest. They keep sending out runners
ฝ่าไปจุดอพยพ|Break through
ไปให้ถึงจุดอพยพและรอเครื่องมารับ|Reach the evacuation point and wait for the pickup
มันขวางทางออกอยู่ ล้มมันให้ได้|It stands in the way out. Bring it down
กระสุนเจาะเกราะ|Piercing rounds
ยิงแรงขึ้น 22%|22% more damage
ตาเหยี่ยว|Hawk eye
ยิงหัวแรงขึ้น 45%|45% more damage to the head
มือไว|Quick hands
เปลี่ยนแม็กเร็วขึ้น 25%|Reload 25% faster
หนังหนา|Thick skin
เจ็บน้อยลง 16%|Take 16% less damage
เลือดนักล่า|Hunter's blood
กำจัดหนึ่งตัวฟื้นเลือด 3|Every kill gives back 3 health
คลังระเบิด|Bomb store
ได้ระเบิดเพิ่มทุกด่าน แรงขึ้น 50%|Extra grenades every stage, 50% stronger
หมอสนาม|Field medic
ช่วยเพื่อนและฟื้นเลือดเร็วขึ้นสองเท่า|Revive and heal twice as fast
หัวกระสุนหนัก|Heavy bullets
ตัวที่โดนยิงชะงักนานขึ้น|Whatever you hit staggers longer
ตลาดอ่าวคุ้ง|Khung Bay Market
บ้านปลายโป๊ะ|Plai Po Village
สวนยางกลางเกาะ|Rubber Plantation
โรงหีบปาล์มเก่า|Old Palm Mill
โรงหีบปาล์ม|Palm Mill
คลองลำแพน|Lamphaen Creek
ท่าเรือข้ามฟาก|Ferry Port
ท่าข้ามฟาก|Ferry Port
บ้านนากุ้ง|Prawn Farm Village
นากุ้ง|Prawn Farm
บ้านดงพร้าว|Coconut Grove Village
ดงพร้าว|Coconut Grove
บังกะโลหาดเปลือกหอย|Seashell Beach Bungalows
หาดเปลือกหอย|Seashell Beach
สถานีวิทยุเขาหินขาว|White Rock Radio Station
เขาหินขาว|White Rock Hill
โรงโม่หินร้าง|Abandoned Quarry
โรงโม่ร้าง|Abandoned Quarry
เกาะตะเกียง|Lantern Islet
เกาะนกเค้า|Owl Islet
เกาะหม้อแกง|Curry Pot Islet
เนินทราย|Sand Hill
บ้านสนฉลู|Son Chalu Village
ทุ่งกลางลม|Windy Meadow
โค้งในอ่าว|Inner Bay
ไร่สับปะรด|Pineapple Fields
แหลมลมโกรก|Windy Cape
เขาเรียงหิน|Stacked Stone Hills
กลางอ่าว|Mid Bay
โรงพยาบาลเนินทราย|Sand Hill Hospital
โรงเรียนบ้านสนฉลู|Son Chalu School
ปืนเล็กกล 5.56|Automatic rifle 5.56
ปืนเล็กกล 7.62|Automatic rifle 7.62
ปืนเล็กกล|Automatic rifle
ปืนเล็กยาว 5.56|Long rifle 5.56
ปืนเล็กยาว|Long rifle
ปืนซุ่มยิงกึ่งอัตโนมัติ|Semi-automatic sniper
ปืนซุ่มยิงลูกเลื่อน|Bolt-action sniper
ปืนซุ่มยิง|Sniper rifle
ปืนกลมือ 9 มม.|Submachine gun 9 mm
ปืนกลมือซองยาว|Long-magazine submachine gun
ลูกซองปั๊ม|Pump shotgun
ปืนพก 9 มม.|Pistol 9 mm
ปืนกลเบา 5.56|Light machine gun 5.56
ปืนกลเบา|Light machine gun
ปืนกลหนัก 7.62|Heavy machine gun 7.62
ปืนกลหนัก|Heavy machine gun
มีดพร้า|Bush knife
ขวานผ่าฟืน|Wood axe
จอบ|Hoe
ลำไม้ไผ่|Bamboo pole
ประแจคอม้า|Pipe wrench
สากกะเบือ|Pestle
กระสุนซุ่มยิง|Sniper rounds
เลือดไหล ใช้ผ้าก๊อซห้ามเลือด|You are bleeding. Gauze stops it
ขาเจ็บ วิ่งไม่ไหว ใช้ผ้าก๊อซพันแผล|Your leg is hurt, no sprinting. Bind it with gauze
แขนเจ็บ มือสั่น ใช้ผ้าก๊อซหรือยาดม|Your arm is hurt and shakes. Use gauze or an inhaler
ไม้กระดานกับสังกะสีบังตาได้แต่กันกระสุนไม่อยู่ ให้หลบหลังอิฐหรือปูน|Planks and sheet metal hide you but do not stop rifle rounds. Get behind brick or concrete
โดนยิงขาจะเดินกะเผลก โดนแขนปืนจะส่าย ผ้าก๊อซหรือกล่องยาช่วยได้|A hit in the leg makes you limp, one in the arm shakes your aim. Gauze or a first-aid box helps
เปลี่ยนแม็กก่อนกระสุนหมดจะเร็วกว่า และได้นัดที่ค้างในรังเพลิงเพิ่มอีกหนึ่ง|Reload before the magazine is empty: it is quicker and keeps one more round in the chamber
ปืนยาวยกขึ้นเล็งช้ากว่าปืนสั้น เข้าตึกแคบใช้ปืนกลมือหรือลูกซองคล่องกว่า|Long guns come up slower than short ones. A submachine gun or shotgun is handier indoors
รอยเลือดบนพื้นบอกทางของคนที่เจ็บ รวมถึงของคุณด้วย ห้ามเลือดก่อนหนี|Blood on the ground shows where the wounded went, you included. Stop the bleeding before you run
ยิงยางให้แตก รถจะช้าลงและดึงไปข้างหนึ่ง|Shoot out a tyre and the car slows down and pulls to one side
ผู้ติดเชื้อที่ขาพังจะคลานเข้ามาแทน ช้าลงมากแต่ยังทำร้ายคุณได้|The infected crawl once their legs are gone. Much slower, but they can still hurt you
จอแบบสมจริง|Realistic screen
ไม่มีเป้าเล็งตอนยิงจากสะโพก ไม่มีเครื่องหมายและเสียงบอกว่ายิงโดน ไม่มีแผนที่ย่อ เหลือแค่เข็มทิศ ต้องดูและฟังเอง|No crosshair from the hip, no marks or sounds for hits, no small map. Only a compass, your eyes and your ears
ซานต้าเกาะใต้|Southern Island Santa
หมวกซานต้า|Santa hat
หมวกซานต้ากับเครา|Santa hat and beard
ไม้เท้าลูกกวาด|Candy cane
ของขวัญ|Present
ซานต้าขึ้นฝั่งแล้ว|Santa has landed
ชุดนี้เป็นของคุณ หยิบมาใส่ได้จากตู้เสื้อผ้าตลอดไป|This outfit is yours. It stays in your wardrobe for good
เครา|Beard
ใส่เครา|With beard
ไม่ใส่เครา|No beard
ใส่ทั้งเซ็ตเลย|Wear it all
เก็บไว้ในตู้เสื้อผ้าก่อน|Keep it in the wardrobe
ไม่พบของขวัญชิ้นนี้|This present was not found
ของขวัญไม่มีขาย|Presents are not for sale
เปิดของขวัญไม่สำเร็จ ลองใหม่อีกครั้ง|The present could not be opened. Try again
เสื้อโค้ตขอบขนฟู เข็มขัดหัวทอง ถุงมือเขียว บูต|Coat trimmed with fur, gold buckle, green gloves, boots
เลือดไหล|Bleeding
ซ่อนตัวในหญ้า|Hidden in the grass
ซ่อนตัวได้บางส่วน|Partly hidden
ยางแตก รถจะช้าลงและดึงไปข้างหนึ่ง|A tyre burst. The car is slower and pulls to one side
ขาเจ็บ|Hurt leg
แขนเจ็บ|Hurt arm
ฟื้นเลือด 22 ห้ามเลือด พันแขนขาที่เจ็บ|Restores 22 health, stops bleeding, binds hurt limbs
ฟื้นเลือด 65 รักษาแผลทุกอย่าง|Restores 65 health, treats every wound
น้ำมะพร้าว|Coconut water
หายเหนื่อยทันที เลือดค่อยๆ ฟื้น 18|Breath back at once, 18 health over time
ยาดม|Inhaler
ตาสว่าง มือนิ่ง 25 วินาที|Clear head, steady hands for 25 seconds
ข้าวเหนียวหมูปิ้ง|Grilled pork and sticky rice
เลือดค่อยๆ ฟื้น 38|38 health over time
เทปผ้า|Cloth tape
ซ่อมเกราะหรือหมวก 90|Mends 90 of a vest or helmet
เสื้อกั๊กช่าง|Workman's vest
เกราะไม้ไผ่อัด|Pressed bamboo armour
เกราะเหล็กแหนบ|Leaf-spring steel armour
หมวกกันน็อก|Motorbike helmet
หมวกช่างก่อสร้าง|Hard hat
หมวกเหล็กเชื่อมเอง|Home-welded steel helmet
ถุงผ้าสะพาย|Cloth sling bag
เป้ผ้าใบ|Canvas backpack
ตะกร้าหวายสะพายหลัง|Rattan back basket
ศูนย์จุดแดง|Red dot sight
กล้อง 4 เท่า|4x scope
กล้อง 8 เท่า|8x scope
ระเบิดขว้าง|Hand grenade
ซองกระสุนยาว|Long magazine
ขวดเพลิง|Fire bottle
ประทัดยักษ์|Giant firecracker
ไม่มีเกราะหรือหมวกที่ต้องซ่อม|No vest or helmet needs mending
ปืนเล็กกล 5.56 คุมง่าย ยิงได้ทุกระยะ|Automatic rifle 5.56, easy to control at any range
ปืนกลมือซองยาว 45 นัด เหมาะในบังเกอร์|Submachine gun, 45 rounds, made for bunkers
ปืนกลเบา 75 นัด ต้องย่อหรือหมอบถึงจะนิ่ง|Light machine gun, 75 rounds, steady only when crouched or prone
ลูกซองปั๊ม ระยะประชิดล้มในนัดสองนัด|Pump shotgun, one or two shots up close
ปืนซุ่มยิงกึ่งอัตโนมัติ กล้อง 4 เท่า|Semi-automatic sniper with a 4x scope
ปืนซุ่มยิงลูกเลื่อน ยิงช้าแต่แรงที่สุด|Bolt-action sniper, slow but the hardest hitter
สองแถว|Songthaew
ตุ๊กตุ๊ก|Tuk-tuk
มอเตอร์ไซค์|Motorbike
รถพุ่มพวง|Grocery truck
ท่าแพปลา|Fish Raft Landing
หาดไม้ล้ม|Fallen Tree Beach
อ่าวปูลม|Ghost Crab Bay
หาดทรายเงิน|Silver Sand Beach
หาดหินแตก|Broken Rock Beach
หาดสนเอน|Leaning Pine Beach
อ่าวเรือจม|Sunken Boat Bay
หาดโรงโม่|Quarry Beach
หาดนกยาง|Egret Beach
อ่าวพะยูนน้อย|Little Dugong Bay
หาดเตยทะเล|Screwpine Beach
ท่าเรือเก่า|Old Pier
หาดคลื่นเบา|Soft Wave Beach
แหลมตะบูน|Cannonball Cape
หาดผักบุ้งทะเล|Morning Glory Beach
ท่าตลาดคุ้ง|Market Landing
อ่าวแมงดา|Horseshoe Crab Bay
ท่าลุงหมึก|Uncle Squid's Landing
หาดปลายฟ้า|Sky's End Beach
อ่าวขาม|Tamarind Bay
หาดลูกมะพร้าว|Coconut Beach
หาดสามก้อน|Three Boulder Beach
เลือกจุดขึ้นฝั่งก่อนเรือออก ใกล้หมู่บ้านของเยอะ แต่คนก็เยอะ|Choose a landing before the boats leave. Villages have more gear and more people
พายุปิดทีละเขต ดูชื่อเขตที่กะพริบบนแผนที่แล้วย้ายก่อนหมดเวลา|The storm closes one district at a time. Watch for the flashing names on the chart and move in time
ติดอยู่ในพายุให้หลบใต้หลังคา เลือดจะลดช้าลงครึ่งหนึ่ง|Caught in the storm? Under a roof you lose health half as fast
ได้ยินเพลงรถพุ่มพวงให้รีบไป ท้ายรถมีของดีที่หาจากที่อื่นไม่ได้|Hurry when you hear the grocery truck's tune. It carries things found nowhere else
เรือหางยาวที่จอดริมหาดขับไปเกาะเล็กได้ ของดีแต่พายุเข้าก่อนเสมอ|Take a long-tail boat to the islets. Good gear, but the storm always gets there first
หมอบในหญ้าทำให้บอทมองเห็นคุณยากขึ้นมาก|Lying in the grass makes you much harder for bots to spot
กระสุนมีเวลาเดินทางและตกตามระยะ ยิงเป้าไกลต้องดักหน้าและเล็งสูงขึ้น|Bullets take time and drop. At long range lead the target and aim higher
กด Shift ค้างตอนเล็งกล้องเพื่อกลั้นหายใจ ปืนจะนิ่งขึ้น|Hold Shift while looking through a scope to hold your breath
ผ้าก๊อซห้ามเลือดได้เร็ว ส่วนของกินค่อยๆ เติมเลือดให้ระหว่างเดิน|Gauze works fast. Food gives health back slowly while you walk
น้ำมะพร้าวเรียกแรงกลับมาทันที เก็บไว้ตอนวิ่งหนีพายุ|Coconut water gives your breath back at once. Keep it for running from the storm
เสื้อเกราะยิ่งหนาวิ่งยิ่งช้า ซ่อมด้วยเทปได้ถ้ายังไม่พัง|Thicker armour makes you slower. Tape mends it as long as it is not broken
เล่นเป็นทีม ถ้าเพื่อนล้มให้กด F ค้างตำแหน่งข้างตัว 7 วินาทีเพื่อช่วย|If a teammate goes down, stand beside them and hold F for 7 seconds
เตรียมเกาะ|Preparing the island
วางของทั่วเกาะ|Placing gear around the island
เกาะคุ้งลม|Khung Lom Island
ออกนอกเมืองแล้ว|You left the town
กลับเข้าไปก่อนเลือดหมด|Get back in before your health runs out
ออกเรือเลย|Leave now
เลือกจุดขึ้นฝั่ง|Choose a landing
เลือกความสามารถ 1 ใน 3|Choose 1 of 3 abilities
คุณจะกลับมาเมื่อทีมผ่านด่านนี้|You come back when the team clears this stage
รอดถึงเช้า|Alive at dawn
ทีมล้มหมดแล้ว|The whole team is down
ตกเรือ|Missed the boat
โดย {0} ด้วย {1} ระยะ {2} ม.|by {0} with {1} from {2} m
โดย {0} ด้วย {1} ระยะ {2} ม. เข้าหัว|by {0} with {1} from {2} m, headshot
ปืนยาว|Long gun
ซ่อน|Hide
แสดง|Show
เดินเล่นรอ|Walk around
ทีมคุณได้ขึ้นเรือ|Your team is on the boat
คุณได้ขึ้นเรือ|You are on the boat
ที่นั่งเที่ยวสุดท้ายเป็นของคุณ|The last seats are yours
ทีม 4 คน ผ่าน {0} ด่านให้ได้ก่อนเช้า|A team of 4. Clear {0} stages before dawn
เพื่อนล้มช่วยขึ้นมาได้ คนที่ตายจะกลับมาเมื่อผ่านด่าน|Help fallen friends up. The dead return when a stage is cleared
ผ่านด่านแล้วเลือกความสามารถเพิ่มได้ 1 อย่าง|After each stage choose one new ability
เปลี่ยนเป็นภาษาไทย|Switch to Thai
เกาะมรสุม|Monsoon Island
ใครเหลือคนสุดท้าย ได้ที่นั่งเรือเที่ยวสุดท้าย|The last ones left get the last seats on the boat
สนามบังเกอร์ {0} ต่อ {1} ล้มแล้วกลับมาใหม่|Bunker field, {0} against {1}, you come back after falling
ทีม 4 คน ฝ่าผู้ติดเชื้อ 8 ด่าน|A team of 4 against 8 stages of infected
คนอื่น|Others
มีคนเล่นอยู่ {0} คน ที่ว่างเติมด้วยบอท|{0} people playing. Bots fill empty seats
ระบบหาคนให้ ที่ว่างเติมด้วยบอท|We find people for you. Bots fill empty seats
คุณกับบอท รวม 50 คน {0} ทีม|You and bots, 50 people in {0} teams
เล่นคนเดียวกับบอท ไม่ต้องรอใคร|Play alone with bots, no waiting
ท่าเรือ|Pier
ตู้เสื้อผ้า|Wardrobe
อันดับ|Ranking
เล่นกับ|Play with
ไปกัน|Go as
คนเดียว|One
สองคน|Two
สี่คน|Four
เพื่อนร่วมเรือ|Boat mates
สุ่มหาให้|Find some
ไปเท่าที่มี|Just us
ความโหด|Danger
บอทเก่ง|Bot skill
เหมาลำไปกับเพื่อน|Charter a boat with friends
หาเที่ยวเรือ|Find a boat
ออกเรือ|Set off
สูงสุด {0} คน|Up to {0} people
ทีมละ {0} คน|Teams of {0}
พายุกำลังจะเข้า|Storm coming
พายุปิดแล้ว|Closed by the storm
ยังแห้ง|Still dry
เขต|districts
รถพุ่มพวง ของดีท้ายรถ|Grocery truck, good things on the tailboard
หมุดของคุณ|Your marker
คลิกเพื่อปักหมุด หมุนล้อเมาส์เพื่อซูม|Click to set a marker, scroll to zoom
แตะเพื่อปักหมุด|Tap to set a marker
อาวุธ|Weapons
เขตสุดท้าย|Last district
ฝนล้อมเข้ามา|The rain closes in
เหลือเขตเดียว ฝนล้อมใน|One district left. Rain closes in in
ฝนเข้าใน|Rain in
ประกาศพายุใน|Storm news in
ยังแห้งอยู่|Still dry:
คุณอยู่ในพายุ|You are in the storm
อยู่ใต้หลังคา โดนเบาลงครึ่งหนึ่ง|Under a roof, half the harm
เลือดกำลังลด วิ่งออกไปเขตที่ยังแห้ง หรือหลบใต้หลังคา|You are losing health. Run to a dry district or get under a roof
พายุเข้าเขตนี้ใน|The storm reaches this district in
ย้ายออกได้แล้ว|Time to move
คนบนเกาะ|on the island
ล้มได้|down
โดนล้ม|fell
ส่งกลับ|sent home
ยิงรัว|Auto
ทีละนัด|Single
ย้ายที่นั่ง|Change seat
ยิงไกล|Long shot
ส่ง|Sent
กลับฝั่ง|home
ม. ส่งกลับแล้ว|m, sent home:
เรือออกใน|Boats leave in
วินาที|seconds
รอคนครบ|Waiting for people
จุดขึ้นฝั่ง|Landing
ยังไม่ได้เลือก คนเรือจะเลือกให้|Not chosen, the boatman decides
คนที่ท่าเรือ|at the pier
ถึงฝั่งใน|Ashore in
แตะปุ่มลงเรือเพื่อกระโดดน้ำก่อนได้|Tap the exit button to jump in early
กระโดดลงน้ำก่อนได้|to jump in early
เมืองนี้กลืนทีมคุณไป|The town swallowed your team
ทีมคุณได้ที่นั่งเที่ยวสุดท้าย|Your team got the last seats
คุณได้ที่นั่งเที่ยวสุดท้าย|You got the last seat
พลาดเรือเที่ยวสุดท้าย|You missed the last boat
แพ้|Lost
ชนะ|Won
ไม่รอด|Lost
ขึ้นเรือ|On board
เรือข้ามฟาก เกาะคุ้งลม|Khung Lom Island ferry
จาก {0} ด่าน|of {0} stages
จาก {0} ทีม|of {0} teams
จาก {0} คน|of {0} people
ดาเมจ|Damage
อยู่รอด|Survived
ค่าเหนื่อย|Your pay
เล่นแบบเยี่ยมชม ยังไม่มีเหรียญ|Visiting, no coins yet
ได้เหรียญผู้รอด {0} เหรียญ แลกของพิเศษได้ในร้านค้า|{0} survivor tokens. Trade them for special things in the shop
ไปอีกเที่ยว|Go again
กลับท่าเรือ|Back to the pier
เหรียญผู้รอด|Survivor tokens
ฝั่งแดง|Red side
ฝั่งน้ำเงิน|Blue side
ฝั่งแดง 2|Red side 2
ฝั่งน้ำเงิน 2|Blue side 2
กำลังรอ {0} และอีก {1} คน โหลดเกม|Waiting for {0} and {1} more to load
ทีม {0}|Team {0}
ของพิเศษ แลกด้วยเหรียญผู้รอดจากเมืองมรณะเท่านั้น|Special things, only for survivor tokens from Dead Town
{0} เหรียญผู้รอด|{0} survivor tokens
เสื้อเชิ้ตแขนยาว|Long-sleeved shirt
เสื้อยืด|T-shirt
เสื้อฮู้ด|Hoodie
แจ็กเก็ต|Jacket
เสื้อกล้าม|Vest top
กางเกงทำงาน|Work trousers
กางเกงยีนส์|Jeans
กางเกงขาสั้น|Shorts
บูต|Boots
ผ้าใบ|Canvas shoes
มรสุมกำลังปิดเกาะ เรือเที่ยวสุดท้ายรับได้ทีมเดียว|The monsoon is closing the island. The last boat takes one team
พักหายใจ ด่านต่อไป {0}|Catch your breath. Next: {0}
เตรียมตัว ด่าน 1|Get ready for stage 1
ด่าน {0} จาก {1}|Stage {0} of {1}
เลือกความสามารถ|Choose an ability
มีแล้ว {0} ขั้น|You have level {0}
ยังไม่มี|Not yet
เก็บได้ 1 ใน 3|Keep 1 of 3
ช่วงพัก เปลี่ยนได้ทันที|Between stages, change at once
เปลี่ยนได้ตอนพักหรือหลังล้ม|Change between stages or after falling
ความสามารถที่มี|Your abilities
เหรียญผู้รอดไม่พอ ขาดอีก {0}|Not enough survivor tokens, {0} short
เมืองมรณะเข้าได้ห้องละ {0} คน|Dead Town takes {0} people per room
ใกล้มือ|Within reach
ปล่อยตรงนี้เพื่อทิ้ง|Drop here to throw away
ปล่อยตรงนี้เพื่อใช้|Drop here to use
ปล่อยตรงนี้เพื่อสวมหรือถือ|Drop here to wear or hold
ของใช้ใกล้มือ|Tool
ยังว่างอยู่|Empty
ยังไม่มีหมวก|No helmet yet
ยังไม่มีเกราะ|No armour yet
ยังไม่มีเป้|No bag yet
ดีกว่าที่ใส่อยู่|Better than yours
จุได้|Holds
ลดความเสียหาย|Stops
ทนได้อีก|Wear left
ระดับ|Level
เลือด {0}|Health {0}
กระเป๋ากางเกง|Trouser pockets
กระสุนทั้งหมด|All ammo
ของกินกับยา|Food and medicine
แตะเพื่อใช้ ลากเพื่อย้ายหรือทิ้ง|Tap to use, drag to move or drop
คลิกเพื่อใช้ ลากเพื่อย้ายหรือทิ้ง กด Shift ค้างเพื่อแบ่งครึ่ง|Click to use, drag to move or drop, hold Shift to split
ไม่มีของใกล้ตัว ลองเข้าไปในอาคาร|Nothing close by. Try inside a building
ปิดกระเป๋า|Close the bag
ผู้เล่น|Player
ปานกลาง|Normal
สุ่มอากาศ|Random weather
ยามเย็น|Sunset
พายุฝน|Storm rain
เอาตัวรอดเป็นคนสุดท้าย เพื่อขึ้นเรือเที่ยวสุดท้าย|Survive as the last one standing to board the final ferry
เดธแมตช์ {0} ต่อ {1} ในสนามบังเกอร์ เกิดใหม่ได้ตลอด|{0}v{1} deathmatch in the bunker field with instant respawns
ร่วมทีม 4 คน ฝ่าฝูงผู้ติดเชื้อเอาชีวิตรอด 8 ด่าน|Squad of 4 surviving 8 stages against the infected
บุคคลที่ 3 (TPP)|Third-person (TPP)
บุคคลที่ 1 (FPP)|First-person (FPP)
ออนไลน์|Online
ห้องเพื่อน|Friends
ฝึกกับบอท|Practice vs Bots
คลัง & ร้านค้า|Locker & Shop
รูปแบบการเล่น|Play mode
ขนาดทีม|Team
คู่|Duo
ทีม 4 คน|Squad of 4
เติมทีม|Fill squad
สุ่มเติมให้ครบ|Auto-fill
มุมมอง|View
ระดับบอท|Bot level
ระดับความโหด|Difficulty
สร้างห้องเพื่อน|Create room
จับคู่เข้าเกม|Find match
เกาะเงียบกำลังถูกพายุกลืนกิน มีเพียงผู้รอดชีวิตคนสุดท้ายเท่านั้นที่ได้กลับฝั่ง|The silent isle is swallowed by the storm. Only the last survivor returns to shore
เครื่องประดับ|Accessories
สวมใส่อยู่|Equipped
เป็นเจ้าของแล้ว|Owned
ผู้รอดชีวิต|Survivors
กำจัด|Kills
ถูกกำจัด|Deaths
กำจัด {0}|Eliminated {0}
{0} ม. • กำจัดแล้ว {1} คน|{0} m • {1} eliminations
พ่ายแพ้|Defeat
ไม่รอด|Eliminated
ยิงหัว|Headshots
รางวัลจากแมตช์|Match rewards
เล่นอีกครั้ง|Play again
ดูเพื่อนเล่น|Spectate
กลับหน้าหลัก|Back to menu
อาวุธหลัก 1|Primary 1
อาวุธหลัก 2|Primary 2
อาวุธประชิด|Melee weapon
ไม่มีเป้สะพาย|No backpack
ไม่มีเสื้อเกราะ|No vest
ไม่มีหมวกเกราะ|No helmet
ยาและเสบียง|Meds & supplies
ของบนพื้น|Ground loot
ถูก {0} กำจัด|Eliminated by {0}
ถูกกำจัด|Eliminated
เอฟเฟกต์ภาพ|Visual effects
วิ่งอัตโนมัติ|Auto-sprint
ยิงอัตโนมัติ|Auto-fire
เก็บของอัตโนมัติ|Auto-pickup
โหมดซ่อน HUD (สมจริง)|Immersive HUD (minimal)
เอาชีวิตรอด • 50 คน|Survival • 50 players
{0}v{1} • เกิดใหม่ตลอด|{0}v{1} • Instant respawn
Co-op 4 คน • 8 ด่าน|4-player Co-op • 8 stages
โหมด|Mode
บอท|Bots
4 คน|4 players
เติมครบ|Auto-fill
เท่าที่มี|As-is
ผูกบัญชี|Link account
ออนไลน์ {0} คน|{0} online
{0} EXP → LV {1}|{0} EXP → LV {1}
รูปแบบการควบคุม|Control mode
คอมพิวเตอร์|Desktop
มือถือ (สัมผัส)|Mobile (Touch)
อัตโนมัติจะเลือกตามอุปกรณ์ หรือสลับเป็นโหมดปุ่มสัมผัสมือถือได้ทันที|Auto-detects your device, or switch directly to mobile touch controls
สอนเล่นทีละขั้น|Step-by-step lessons
บอกทีละเรื่องว่าต้องทำอะไรในแมตช์แรก เปิดใหม่ได้ถ้าอยากเริ่มเรียนอีกครั้ง|Tells you one thing at a time in your first match. Switch it back on to start over
เดินไปข้างหน้า|Walk forward
ขยับเมาส์เพื่อหันมอง|Move the mouse to look
ลากนิ้วซ้ายเพื่อเดิน|Drag your left thumb to walk
ลากนิ้วขวาเพื่อหันมอง|Drag your right thumb to look
เข้าบ้านหาปืน ยืนใกล้ของแล้วกด|Find a gun in a house, stand close and press
เข้าบ้านหาปืน แล้วแตะชื่อของเพื่อเก็บ|Find a gun in a house and tap its name to take it
เลือดลด กดเพื่อรักษา|You are hurt, press to heal
เลือดลด แตะรูปหัวใจเพื่อรักษา|You are hurt, tap the heart to heal
คลิกขวาเพื่อเล็ง|Right click to aim
คลิกซ้ายเพื่อยิง|Left click to fire
แตะรูปตาเพื่อเล็ง|Tap the eye to aim
แตะปุ่มแดงเพื่อยิง|Tap the red button to fire
เปิดกระเป๋า ใส่กล้องและของแต่งให้ปืน|Open the bag and fit scopes and parts to your gun
แตะรูปเป้ เปิดกระเป๋า ใส่กล้องและของแต่งให้ปืน|Tap the backpack and fit scopes and parts to your gun
เปิดแผนที่ ดูว่าพายุจะเข้าเขตไหน|Open the map and see where the storm goes next
แตะรูปแผนที่ ดูว่าพายุจะเข้าเขตไหน|Tap the map and see where the storm goes next
ข้าม|Skip
เล็กกล 5.56|Auto 5.56
เล็กกล 7.62|Auto 7.62
เล็กยาว 5.56|Rifle 5.56
ซุ่มยิงกึ่งออโต้|Semi sniper
ซุ่มยิงลูกเลื่อน|Bolt sniper
กลมือ 9 มม.|SMG 9 mm
กลมือยาว|Long SMG
กลเบา 5.56|LMG 5.56
กลหนัก 7.62|HMG 7.62
เปิดแผนที่ก่อนพายุเข้า แล้วย้ายไปเขตที่ยังแห้ง|Check the map before the storm moves and go where it is still dry
รอบหน้าเลือกจุดขึ้นฝั่งที่คนน้อย แล้วเก็บปืนกับเกราะให้ครบก่อน|Next time land where few people go and get a gun and armour first
สวมหมวกไว้เสมอ โดนยิงหัวแล้วยังมีโอกาสรอด|Always wear a helmet, it can save you from a head shot
ข้ามที่โล่งให้วิ่งซิกแซก และหาที่กำบังทุกช่วง|Zigzag across open ground and go from cover to cover
ยิงเสร็จแล้วย้ายที่ คนอื่นได้ยินเสียงปืนของคุณ|Move after you fire, others can hear your gun
หมอบในหญ้าแล้วรอให้เขาเดินมาใกล้ก่อนยิง|Lie in the grass and let them come close before you fire
พายุ|Storm
ไม่มีออร่า|No aura
ออร่าเพลิงสุริยะ|Solar flame aura
ออร่าสายฟ้าคราม VIP|Blue lightning aura VIP
ออร่ามรกตไซเบอร์ VIP|Cyber emerald aura VIP
ออร่าพลาสม่าทมิฬ VIP|Dark plasma aura VIP
ออร่ามังกรทองจักรพรรดิ VIP|Golden dragon aura VIP
ไม่ใส่เข็มขัดเสริม|No extra belt
เข็มขัดผ้าใบยุทธวิธี|Canvas utility belt
เข็มขัดหนังหัวทองเหลือง|Leather belt, brass buckle
เข็มขัดแทคติคอลกระเป๋าข้าง|Belt with side pouches
เข็มขัดหนังโซ่เงินสตรีท|Leather belt, silver chain
เข็มขัดหัวทองคำ 24K VIP|24K gold buckle belt VIP
ตามชุดเซ็ต|As in the outfit
ขาสั้นสปอร์ตดำ|Black sport shorts
ขาสั้นกากีชายฝั่ง|Khaki coast shorts
ขาสั้นลายดอกทะเล|Sea flower shorts
ขาสั้นมวยไทยแดงทอง|Red and gold Muay Thai shorts
ขาสั้นผ้าขาวม้า|Checked loincloth shorts
ยีนส์ขายาวน้ำเงิน|Blue jeans
ยีนส์สลิมขายาวดำ|Slim black jeans
คาร์โก้ขายาวเขียวทหาร|Olive cargo trousers
คาร์โก้แทคติคอลดำ|Black cargo trousers
ขายาวสลิมดำทอง VIP|Slim black and gold trousers VIP
รองเท้าแตะหนีบช้างดาว|Classic flip-flops
แตะหนีบดำทองชายหาด|Black and gold flip-flops
แตะสวมสปอร์ตขาวดำ|White and black slides
แตะสวมนีออนสตรีท|Neon slides
ผ้าใบขาวคลาสสิก|Classic white sneakers
ผ้าใบแดงดำไฮท็อป|Red and black high-tops
ผ้าใบสตรีทเขียวนีออน|Neon green sneakers
ผ้าใบไซเบอร์เรืองแสง VIP|Glowing cyber sneakers VIP
บูทหนังน้ำตาลลุยป่า|Brown leather trail boots
บูทคอมแบตทหารดำ|Black combat boots
บูททะเลทรายยุทธวิธี|Desert boots
บูทหุ้มเกราะทองคำ VIP|Gold plated boots VIP
ชุดซานต้าเกาะใต้|Southern isle Santa
ไม่ใส่แว่น|No glasses
แว่นกันแดดนักบิน|Aviator sunglasses
แว่นทรงเหลี่ยมดำ|Square black glasses
แว่นกันแดดเลนส์ชา|Tea-tint sunglasses
แว่นกันลมแทคติคอล|Wind goggles
แว่นกรอบทองหรู VIP|Gold frame glasses VIP
แว่นไซเบอร์เรืองแสง VIP|Glowing cyber glasses VIP
หมวกบักเก็ตดำ|Black bucket hat
หมวกแก๊ปดำทอง VIP|Black and gold cap VIP
ไม่ใส่ที่ปิดปาก|No face cover
หน้ากากผ้าสีดำ|Black cloth mask
ผ้าปิดปากผ้าขาวม้า|Checked cloth face wrap
ผ้าปิดปากสตรีทขาวดำ|Black and white bandana
หน้ากากกรองแทคติคอล|Filter mask
หน้ากากไซเบอร์นีออน VIP|Neon cyber mask VIP
ไม่ใส่สร้อย|No necklace
สร้อยเชือกจี้เปลือกหอย|Seashell cord necklace
สร้อยด็อกแท็กทหาร|Dog tags
สร้อยโซ่เงินคิวบา|Silver Cuban chain
สร้อยทองคำ 24K เส้นใหญ่ VIP|Heavy 24K gold chain VIP
สร้อยจี้เพชรจักรพรรดิ VIP|Diamond pendant VIP
เสื้อกล้ามขาว|White tank top
เสื้อกล้ามดำสลิม|Slim black tank top
เสื้อยืดขาวคลีน|Plain white tee
เสื้อยืดดำสตรีท|Black street tee
เสื้อยืดลายทางกะลาสี|Striped sailor tee
เสื้อฮาวายลายดอก|Flowered beach shirt
เชิ้ตม่อฮ่อมแขนยาว|Indigo farm shirt
เสื้อคอมแบตแขนยาว|Long-sleeved combat shirt
เชิ้ตไหมดำทอง VIP|Black and gold silk shirt VIP
ไม่ใส่เสื้อนอก|No jacket
แจ็กเก็ตยีนส์เปิดอก|Open denim jacket
แจ็กเก็ตหนังน้ำตาลเปิดอก|Open brown leather jacket
แจ็กเก็ตไบค์เกอร์ดำเปิดอก|Open black biker jacket
บอมเบอร์ทหารเปิดอก|Open bomber jacket
แจ็กเก็ตผ้าขาวม้าเปิดอก|Open checked cloth jacket
ฮู้ดดี้สตรีทดำนีออน|Black and neon hoodie
เสื้อคลุมกู้ภัยสะท้อนแสง|Reflective rescue coat
แจ็กเก็ตมังกรดำทอง VIP|Black and gold dragon jacket VIP
แจ็กเก็ตไซเบอร์นีออน VIP|Neon cyber jacket VIP
กรองรายการ|Filter
กางเกง|Trousers
กางเกงขายาว ทรงพอดีตัว|Long trousers, regular fit
กางเกงขาสั้น ระบายอากาศคล่องตัว|Shorts, light and easy to move in
กางเกงคาร์โก้|Cargo trousers
กำลังใส่อยู่|Wearing it
ขายาว|Long
ขาสั้น|Shorts
ชุดเซ็ต|Outfits
ตำนาน|Legendary
ทั่วไป|Common
ทั้งหมด|All
ที่ปิดปาก|Face
ที่ปิดปาก 3D เข้ารูปสันจมูกและคาง|Follows the shape of nose and chin
ที่มีแล้ว|Owned
บูท|Boots
ผู้รอด|Survivor
มหากาพย์|Epic
มาตรฐาน|Standard
ยังไม่มีรายการในหมวดนี้|Nothing here yet
รองเท้า|Shoes
รองเท้าบูท|Boots
รองเท้าแตะ|Sandals
รองเท้าแตะสวม|Slides
รองเท้าแตะหนีบ|Flip-flops
ราคาสูง|High price
สร้อย|Necklaces
สร้อยคอเห็นชัดเมื่อใส่เสื้อกล้ามหรือเปิดอก|Shows best with a tank top or an open jacket
หมวดย่อย|Section
หายาก|Rare
ออร่าปืน|Gun aura
แสงรอบตัวปืน เห็นทั้งมุมมองบุคคลที่ 1 และ 3 แลกด้วยเหรียญหรือเพชร VIP|A glow around the gun, seen in both views. Costs coins or VIP gems
เข็มขัด|Belts
เข็มขัด 3D สวมทับรอบเอว|Worn over the waist
เติมเงิน VIP|VIP
เติมเพชร VIP|Get VIP gems
เทพเจ้า VIP|Mythic VIP
เทศกาล|Festive
เสื้อคลุมกันลมแบบสวมทับ|Wind coat worn on top
เสื้อนอก|Jackets
เสื้อนอกเปิดอก|Open jackets
เสื้อนอกแบบเปิดอก เห็นเสื้อในและสร้อยคอชัดเจน|Open at the front, shows the shirt and necklace
เสื้อผ้า|Clothes
เสื้อใน|Shirts
แยกประเภท|By type
แลกด้วยเหรียญผู้รอดจากเมืองมรณะ|Paid with survivor tokens from Dead Town
แว่น|Glasses
แว่นตา 3D กระชับรับโครงหน้าทั้งชายและหญิง|Fits every face
แสดงเมื่อไม่ได้สวมหมวกเกราะ|Shown while no helmet is worn
ใช้กางเกงตามชุดเซ็ตหลัก|Uses the outfit's trousers
ใช้รองเท้าตามชุดเซ็ตหลัก|Uses the outfit's shoes
ใช้เข็มขัดมาตรฐานตามชุด|Uses the outfit's belt
ใช้เสื้อในตามชุดเซ็ตหลัก|Uses the outfit's shirt
ใส่เดี่ยวหรือซ้อนใต้เสื้อนอกเปิดอกได้|Wear it alone or under an open jacket
ไม่สวมที่ปิดปาก|No face cover
ไม่สวมสร้อยคอ|No necklace
ไม่สวมเสื้อคลุมด้านนอก|No jacket
ไม่สวมแว่นตา|No glasses
ไอเทมพรีเมียมสำหรับเติมเงิน VIP (เพชร VIP)|Premium item for VIP gems
เวลาอยู่รอด|Time alive
เพชร VIP|VIP gems
อยู่ในพายุ • หลบใต้หลังคาลดดาเมจ 50%|In the storm • a roof halves the damage
ใต้หลังคา • ลดดาเมจพายุ 50%|Under a roof • storm damage halved
พายุกำลังเข้า {0}|Storm coming to {0}
พิมพ์คุยกับทีม|Type to your team
ส่งข้อความ|Send message
ปิดแชท|Close chat
พิมพ์ข้อความ|Type a message
พิมพ์คุยกันได้ทั้งห้อง คนนอกห้องไม่เห็น|Everyone in this room can read what you type, nobody else
ขอช่วยหน่อย|Need help
รอก่อน|Wait
เจอศัตรูทางนี้|Enemy this way
ขอกระสุนหน่อย|Need ammo
มียาไหม|Any meds?
ไปกันเลย|Let's go
ขอบคุณ|Thanks
ปิดเสียงหรือบล็อก|Mute or block
ปิดเสียง: คุณจะไม่ได้ยินและไม่เห็นข้อความของคนนั้น เขาไม่รู้ตัว|Mute: you no longer hear or read this player. They are not told
บล็อก: ต่างคนต่างไม่ได้ยินกันทุกแมตช์ และเลิกเป็นเพื่อนกัน|Block: neither of you hears the other in any match, and you stop being friends
ยังไม่มีผู้เล่นคนอื่นที่นี่|Nobody else is here yet
เปิดเสียง|Unmute
ปิดเสียง|Mute
ยืนยันบล็อก|Confirm block
บล็อก|Block
คนที่บล็อกไว้|Blocked players
เลิกบล็อก|Unblock
คุยกับทีมด้วยไมค์|Talk to your team
ได้ยินเฉพาะเพื่อนร่วมทีมในแมตช์นี้ เกมไม่บันทึกเสียงไว้ และปิดไมค์ได้ทุกเมื่อ เบราว์เซอร์จะถามขอใช้ไมค์ ให้กดอนุญาต|Only team mates in this match hear you. The game keeps no recording and you can turn the mic off at any time. Your browser will ask to use the microphone: press Allow
ใส่หูฟังจะช่วยไม่ให้เสียงเกมย้อนเข้าไมค์|Headphones keep the game's sound out of your mic
เปิดไมค์|Turn on mic
ไว้ก่อน|Not now
คุย|Chat
คุยกับ {0} สองคน|Just you and {0}
เข้าเกมใหม่อีกครั้งก่อนพิมพ์|Reopen the game before typing
พิมพ์เร็วไป รอสักครู่|Too fast. Wait a moment
ส่งข้อความเดิมซ้ำหลายครั้งแล้ว|You have sent that several times already
คุยส่วนตัวได้เฉพาะเพื่อนในรายชื่อ|Private chat is for friends only
ยังไม่ได้อยู่ในทีม|You are not in a team yet
เพื่อนออฟไลน์อยู่ ไว้ส่งตอนเพื่อนเข้าเกม|Your friend is offline. Try when they are in the game
ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่|Too many tries. Wait a moment and try again
ไม่พบผู้เล่นคนนี้แล้ว|This player is no longer here
ยังต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง|Not connected to the server. Try again
ส่งคำขอไม่สำเร็จ|Could not send the request
ดำเนินการไม่สำเร็จ|That did not work
ลบไม่สำเร็จ|Could not remove
ส่งคำชวนไม่สำเร็จ|Could not send the invite
ชวนคุณเข้าทีม (| invites you to a team (
กำลังเล่น{0}|Playing{0}
เป็นเพื่อนกันแล้ว!|You are friends now!
ส่งคำขอเป็นเพื่อนแล้ว|Friend request sent
รับเป็นเพื่อนเรียบร้อย|Friend added
ปฏิเสธคำขอแล้ว|Request declined
ล้างคำค้นหา|Clear search
กำลังค้นหา...|Searching...
ไม่พบผู้เล่นที่ตรงกับคำค้นหา|No player matches
รอตอบรับ|Waiting
เพิ่ม|Add
คำขอเป็นเพื่อน (|Friend requests (
ปฏิเสธ|Decline
รอเพื่อนตอบรับ (|Waiting for them (
ยกเลิกคำขอ|Cancel request
รายชื่อเพื่อน (|Friends (
ยังไม่มีเพื่อนในรายชื่อ ค้นหาชื่อเพื่อนหรือส่งรหัส|No friends yet. Search by name, or send your code
ให้เพื่อนได้เลย|to a friend
ลบ {0}|Remove {0}
ชวนเพื่อนที่ออนไลน์ (|Invite friends online (
ไม่สามารถเพิ่มตัวเองเป็นเพื่อนได้|You cannot add yourself
รายชื่อเพื่อนเต็มแล้ว (สูงสุด {0} คน)|Your friends list is full (at most {0})
มีคำขอที่รอตอบรับเยอะเกินไป|Too many requests are still waiting
ไม่พบคำขอเป็นเพื่อนนี้|This request is gone
ต้องเป็นเพื่อนกันก่อนจึงจะส่งคำชวนได้|You can only invite friends
เพื่อนคนนี้ไม่ได้ออนไลน์อยู่ในขณะนี้|This friend is not online right now
อยู่ในพายุ • รีบหนีเข้าเขตปลอดภัย|In the storm • head to the safe zone
• เขตปลอดภัย {0} ม.|• Safe zone {0} m
ลูกกลิ้ง / {0} สลับระยะ|Wheel / {0} toggle zoom
สลับระยะ|Toggle zoom
สรุปผล|Match summary
เมนู|Menu
กำลังคำนวณรางวัล...|Calculating rewards...
ยังไม่ได้รับรางวัลในแมตช์นี้|No rewards for this match
เขตพายุกำลังจะเข้า|Approaching storm zone
ทิศทางเขตปลอดภัย|Safe zone direction
รายชื่อเพื่อนของอีกฝ่ายเต็มแล้ว (สูงสุด {0} คน)|Their friends list is full (at most {0})
กำลังเปิดห้องเกมอยู่ กรุณารอสักครู่|Starting the match room. Please wait a moment
แชทโลก|World chat
แชทโลก • พิมพ์คุยหรือหาเพื่อนเล่น|World chat • Say hi or find a squad
เปิดแชทโลก|Open world chat
ย่อแชทโลก|Minimize world chat
พิมพ์คุยในแชทโลก...|Message world chat...
พิมพ์คุยในแชทโลก|Message world chat
ยังไม่มีข้อความ ทักทายหรือชวนเพื่อนเล่นได้เลย|No messages yet. Say hi or invite players to squad up
เข้าร่วม|Join
เข้าร่วมห้อง {0}|Join room {0}
ปืนสไนเปอร์ซูมได้ 2 ระดับ ใช้ลูกกลิ้งเมาส์สลับระยะ|Sniper scopes have 2 zoom levels — scroll the mouse wheel to toggle
หลบใต้หลังคาช่วยลดดาเมจจากพายุได้ 50%|Taking cover under a roof reduces storm damage by 50%
รถพุ่มพวงมักมีไอเทมระดับสูงซ่อนอยู่|Grocery vans often hold high-tier loot
ลูกศรสีเขียวบนเข็มทิศชี้ไปทางเขตปลอดภัย|The green arrow on the compass points toward the safe zone
กด Esc เพื่อปิดกระเป๋าหรือแผนที่ได้ทันที|Press Esc to close your backpack or map anytime
พิมพ์ถี่เกินไป รอสักครู่|Typing too fast. Wait a moment
ตั้งรหัสผ่านใหม่ด้วยอีเมล|Reset password by email
ชื่อผู้ใช้หรืออีเมล|Username or email
ชื่อผู้ใช้ หรือ you@mail.com|Username or you@mail.com
ลืมรหัสผ่าน (ใช้รหัสกู้คืน)|Forgot password (recovery code)
ลืมรหัสผ่าน (ส่งโค้ดทางอีเมล)|Forgot password (code by email)
อีเมล|Email
{0} · ยืนยันแล้ว|{0} · confirmed
{0} · รอยืนยัน|{0} · awaiting confirmation
อีเมลที่ผูกไว้|Linked email
ยืนยันแล้ว ใช้เข้าสู่ระบบและตั้งรหัสผ่านใหม่ได้ ข้อมูลตัวละครจะไม่หาย|confirmed. Use it to sign in or set a new password. Your character data is safe.
เปลี่ยนอีเมล|Change email
ยืนยันอีเมลสำเร็จ|Email confirmed
ยืนยันอีเมล|Confirm email
เราส่งลิงก์และโค้ด 6 หลักไปที่อีเมลแล้ว กดลิงก์ในเมล หรือใส่โค้ดตรงนี้ (หมดอายุใน 30 นาที ดูในสแปมด้วย)|We emailed a link and a 6-digit code. Tap the link, or type the code here (expires in 30 min, check spam too).
ยืนยัน|Confirm
ใช้อีเมลอื่น / ส่งใหม่|Use another email / resend
ส่งอีเมลแล้ว|Email sent
ผูกอีเมลเพื่อกู้ข้อมูล|Link an email to recover your data
ผูกแล้วเปลี่ยนเครื่องหรือลืมรหัสผ่านก็กู้คืนได้ ข้อมูลผู้เล่นจะไม่สูญหาย|Once linked, you can recover your account on a new device or after forgetting your password. Your player data won't be lost.
ส่งอีเมลยืนยัน|Send confirmation email
มีโค้ดแล้ว ใส่โค้ดยืนยัน|I have a code
ถ้าอีเมลนี้ผูกกับบัญชี เราส่งโค้ด 6 หลักให้แล้ว (หมดอายุใน 30 นาที ดูในสแปมด้วย)|If this email is linked to an account, we sent a 6-digit code (expires in 30 min, check spam too).
โค้ด 6 หลัก|6-digit code
ส่งโค้ดทางอีเมล|Send code by email
กลับไปเข้าสู่ระบบ|Back to sign in
ยืนยันอีเมล {0} สำเร็จ บัญชีของคุณปลอดภัยขึ้นแล้ว|Email {0} confirmed. Your account is safer now.
ยืนยันอีเมลไม่สำเร็จ|Could not confirm email
รูปแบบอีเมลไม่ถูกต้อง|Invalid email format
อีเมลนี้ยืนยันกับบัญชีนี้แล้ว|This email is already confirmed on this account
เพิ่งส่งไป รอ 1 นาทีแล้วกดส่งใหม่|Just sent. Wait 1 minute before resending
ขอบ่อยเกินไป ลองใหม่ภายหลัง|Too many requests. Try again later
ส่งอีเมลไม่สำเร็จ ลองใหม่ภายหลัง|Could not send the email. Try again later
ลิงก์ยืนยันนี้หมดอายุหรือใช้ไปแล้ว ขอส่งใหม่ในหน้าบัญชี|This link has expired or was already used. Request a new one in your account page
โค้ดหมดอายุ ขอส่งอีเมลใหม่|Code expired. Request a new email
ใส่โค้ดผิดเกินกำหนด ขอส่งอีเมลใหม่|Too many wrong codes. Request a new email
โค้ดไม่ถูกต้อง|Wrong code
ผูกอีเมลนี้ไม่ได้ ลองอีเมลอื่น|This email can't be linked. Try another
โค้ดไม่ถูกต้องหรือหมดอายุ|Wrong or expired code
`;
/** `Thai|English`, one per line. */
export const parse = (lines: string): Record<string, string> => Object.fromEntries(lines.trim().split('\n').map((l) => {
  const i = l.indexOf('|');
  return [l.slice(0, i), l.slice(i + 1)];
}));
export const EN = parse(LINES);
