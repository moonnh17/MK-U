# 도트 아트 목록

`npm run assets`로 데이터에서 다시 만든다. 직접 고치지 말 것.

- 그림 파일: `public/assets/` 아래 PNG. 키마다 한 장, 프레임은 가로로 이어 붙인다.
- 등록: `src/data/art.json`의 `sprites`에 `"키": { "file", "frameWidth", "frameHeight", "frames", "anchor" }`. 적지 않은 키는 색 사각형 그대로.
- 크기: 권장 캔버스 = 판정 크기. 더 크게 그려도 판정은 그대로다. 기준점 feet는 판정이 그림 아래쪽에, center는 가운데에 놓인다.
- 애니메이션(플레이어·적): `"anims": { "idle": { "from", "to", "fps" }, "move": { ... } }`(프레임 번호 0부터). 그림은 오른쪽을 보게 그리고(왼쪽이면 `"facing": "left"`), 움직이는 방향에 따라 좌우로 뒤집는다.
- item·icon은 게임 화면이 아니라 카드·인벤토리·HUD 아이콘이다. tile은 한 장을 반복해서 깐다(문은 잠겼을 때만 보인다).

전체 943개 · 그림 있음 932개

## player (9)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `player_human` | 플레이어 | 10×10 | feet | #e8e2d0 | mku/player_human.png (13프레임) |
| `player_hectar` | 플레이어 헥타르 | 10×10 | feet | #e8e2d0 | mku/player_hectar.png (13프레임) |
| `player_acro` | 플레이어 아크로 | 10×10 | feet | #e8e2d0 | mku/player_acro.png (13프레임) |
| `player_magiMage` | 플레이어 마기법사 | 10×10 | feet | #e8e2d0 | mku/player_magiMage.png (13프레임) |
| `player_hwigang` | 플레이어 휘강파 | 10×10 | feet | #e8e2d0 | mku/player_hwigang.png (13프레임) |
| `player_baekon` | 플레이어 백온파 | 10×10 | feet | #e8e2d0 | mku/player_baekon.png (13프레임) |
| `player_warrior` | 플레이어 전사 | 10×10 | feet | #e8e2d0 | mku/player_warrior.png (13프레임) |
| `player_barbarian` | 플레이어 야만용사 | 10×10 | feet | #e8e2d0 | mku/player_barbarian.png (13프레임) |
| `player_paladin` | 플레이어 성기사 | 10×10 | feet | #e8e2d0 | mku/player_paladin.png (9프레임) |

## weapon (43)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `weapon_pistol` | 권총 | 6×6 | center | #c8c8c8 | mku/weapon_pistol.png (1프레임) |
| `weapon_shotgun` | 산탄총 | 8×8 | center | #c89a5a | mku/weapon_shotgun.png (1프레임) |
| `weapon_smg` | 기관단총 | 7×7 | center | #9ab0c8 | mku/weapon_smg.png (1프레임) |
| `weapon_sniper` | 저격총 | 10×10 | center | #5a6a8a | mku/weapon_sniper.png (1프레임) |
| `weapon_grenade_launcher` | 유탄발사기 | 9×9 | center | #8a7a3a | mku/weapon_grenade_launcher.png (1프레임) |
| `weapon_dagger` | 검 | 9×9 | center | #d0d8e8 | mku/weapon_dagger.png (1프레임) |
| `weapon_greatsword` | 대검 | 12×12 | center | #b0b8d0 | mku/weapon_greatsword.png (1프레임) |
| `weapon_spear` | 창 | 12×12 | center | #c8b07a | mku/weapon_spear.png (1프레임) |
| `weapon_handi` | 신궁 환디 | 12×12 | center | #ff3b3b | mku/weapon_handi.png (1프레임) |
| `weapon_rasalgethi_club` | 라스알게티의 곤봉 | 11×11 | center | #b0583a | mku/weapon_rasalgethi_club.png (1프레임) |
| `weapon_avior_staff` | 아비오르의 지팡이 | 11×11 | center | #8a6aff | mku/weapon_avior_staff.png (1프레임) |
| `weapon_rasalhague_sword` | 라스알히게의 검 | 11×11 | center | #4a9aff | mku/weapon_rasalhague_sword.png (1프레임) |
| `weapon_broken_blade` | 부러진 칼날 | 6×6 | center | #b8bcc8 | mku/weapon_broken_blade.png (1프레임) |
| `weapon_hanabi` | 한아비 | 11×11 | center | #ffb04a | mku/weapon_hanabi.png (1프레임) |
| `weapon_al_gul_blade` | 알 굴 참마검 | 11×11 | center | #c8ccd8 | mku/weapon_al_gul_blade.png (1프레임) |
| `weapon_gihwan_arm` | 기환의 팔 | 11×11 | center | #3a7bff | mku/weapon_gihwan_arm.png (1프레임) |
| `weapon_ancient_core` | 고대병기의 코어 | 8×8 | center | #a05aff | mku/weapon_ancient_core.png (1프레임) |
| `weapon_eclipse_core` | 식광의 핵 | 8×8 | center | #ff3a4a | mku/weapon_eclipse_core.png (1프레임) |
| `weapon_algieba_sling` | 알기에바의 새총 | 11×11 | center | #5ad0f0 | mku/weapon_algieba_sling.png (1프레임) |
| `weapon_nekkar_cleaver` | 네카르의 식칼 | 9×9 | center | #a03a3a | mku/weapon_nekkar_cleaver.png (1프레임) |
| `weapon_argo_banner` | 아르고 원정대의 깃발 | 14×14 | center | #d02a3a | mku/weapon_argo_banner.png (1프레임) |
| `weapon_curved_bow` | 곡궁 | 9×9 | center | #a0784a | mku/weapon_curved_bow.png (1프레임) |
| `weapon_mg70` | 헥타르제 MG70 | 11×11 | center | #3a9ad9 | mku/weapon_mg70.png (1프레임) |
| `weapon_flame_staff` | 보급형 마력사출기 | 10×10 | center | #ff7a2a | mku/weapon_flame_staff.png (1프레임) |
| `weapon_zephyr` | 서풍 | 10×10 | center | #5ad0d0 | mku/weapon_zephyr.png (1프레임) |
| `weapon_soul_calibur` | 소울 칼리버 | 12×12 | center | #7a4ad0 | mku/weapon_soul_calibur.png (1프레임) |
| `weapon_magi_fang` | 마기족의 송곳니 | 11×11 | center | #c0202a | mku/weapon_magi_fang.png (1프레임) |
| `weapon_antimatter_pistol` | 반물질 권총 | 9×9 | center | #3a7bff | mku/weapon_antimatter_pistol.png (1프레임) |
| `weapon_orbital_disc` | 궤도절삭륜 | 9×9 | center | #7a8aa0 | mku/weapon_orbital_disc.png (1프레임) |
| `weapon_space_needle` | 아크로제 공간봉합침 | 11×11 | center | #c0202a | mku/weapon_space_needle.png (1프레임) |
| `weapon_bootleg_gun` | 야시장 복제총 | 11×11 | center | #3ad9e0 | mku/weapon_bootleg_gun.png (1프레임) |
| `weapon_debtor_arm` | 체납자의 의수 | 10×10 | center | #e0b030 | mku/weapon_debtor_arm.png (1프레임) |
| `weapon_hwan_remnant` | 환국의 잔명 | 12×12 | center | #6a5030 | mku/weapon_hwan_remnant.png (1프레임) |
| `weapon_mintaka_primary` | 민타카의 쌍성 지팡이 | 12×12 | center | #4a8aff | mku/weapon_mintaka_primary.png (1프레임) |
| `weapon_mintaka_eclipse` | 민타카의 쌍성 지팡이 | 12×12 | center | #2a3a8a | mku/weapon_mintaka_eclipse.png (1프레임) |
| `weapon_mintaka_align` | 민타카의 쌍성 지팡이 | 12×12 | center | #6a9aff | mku/weapon_mintaka_align.png (1프레임) |
| `weapon_wooden_staff` | 나무 지팡이 | 9×9 | center | #a07a4a | mku/weapon_wooden_staff.png (1프레임) |
| `weapon_spirit_fist` | 정령의 주먹 | 11×11 | center | #6a4a2a | mku/weapon_spirit_fist.png (1프레임) |
| `weapon_elder_wand` | 딱총나무 지팡이 | 12×12 | center | #fff0c0 | mku/weapon_elder_wand.png (1프레임) |
| `weapon_unstable_shard` | 불안정 마기 조각 | 9×9 | center | #b266ff | mku/weapon_unstable_shard.png (1프레임) |
| `weapon_seven_star_gavel` | 칠성신의 법봉 | 12×12 | center | #ffd76a | mku/weapon_seven_star_gavel.png (1프레임) |
| `weapon_denebola_blade` | 데네볼라의 사복검 | 11×11 | center | #3a7bff | mku/weapon_denebola_blade.png (1프레임) |
| `weapon_fist` | 주먹 | 6×6 | center | #e8c8a0 | mku/weapon_fist.png (1프레임) |

## projectile (79)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `fx_golem_laser` | 고대병기의 코어 (fx) | 12×12 | center | #a05aff | mku/fx_golem_laser.png (1프레임) |
| `fx_eclipse_meteor` | 식광의 핵 (fx) 외 1곳 | 10×10 | center | #ff3a4a | mku/fx_eclipse_meteor.png (1프레임) |
| `projectile_arrow` | 곡궁 (fx) 외 1곳 | 3×3 | center | #c8a070 | mku/projectile_arrow.png (1프레임) |
| `fx_w_flame` | 보급형 마력사출기 (fx) 외 1곳 | 8×8 | center | #ff7a2a | mku/fx_w_flame.png (7프레임) |
| `projectile_zephyr_arrow` | 서풍 (fx) | 3×3 | center | #7ae8f0 | mku/projectile_zephyr_arrow.png (1프레임) |
| `fx_soul_burst` | 소울 칼리버 (fx) | 20×20 | center | #c060ff | mku/fx_soul_burst.png (1프레임) |
| `skill_antimatter_shellA` | 반물질 권총 (fx) 외 1곳 | 9×9 | center | #5ab0ff | mku/skill_antimatter_shellA.png (6프레임) |
| `skill_antimatter_blastA` | 반물질 권총 (fx) 외 1곳 | 24×24 | center | #5ab0ff | mku/skill_antimatter_blastA.png (6프레임) |
| `proj_orbital_disc` | 궤도절삭륜 (fx) | 10×10 | center | #5ad9ff | mku/proj_orbital_disc.png (1프레임) |
| `proj_space_needle` | 아크로제 공간봉합침 (fx) | 12×12 | center | #ff2a3a | mku/proj_space_needle.png (1프레임) |
| `fx_hwan_gauge` | 환국의 잔명 (fx) | 12×12 | center | #ffd27a | mku/fx_hwan_gauge.png (6프레임) |
| `fx_mintaka_bolt` | 민타카의 쌍성 지팡이 (fx) | 11×11 | center | #bfe6ff | mku/fx_mintaka_bolt.png (4프레임) |
| `fx_mintaka_gravity` | 민타카의 쌍성 지팡이 (fx) | 15×15 | center | #3a6aff | mku/fx_mintaka_gravity.png (4프레임) |
| `fx_mintaka_align` | 민타카의 쌍성 지팡이 (fx) | 19×19 | center | #e0f4ff | mku/fx_mintaka_align.png (4프레임) |
| `fx_mintaka_burst` | 민타카의 쌍성 지팡이 (fx) | 90×90 | center | #9ad8ff | mku/fx_mintaka_burst.png (6프레임) |
| `proj_spirit_fist` | 정령의 주먹 (fx) | 10×10 | center | #5adf8a | mku/proj_spirit_fist.png (1프레임) |
| `fx_spirit_fist_blast` | 정령의 주먹 (fx) | 24×24 | center | #5adf8a | mku/fx_spirit_fist_blast.png (1프레임) |
| `fx_hw_recoil` | 불안정 마기 조각 (fx) 외 1곳 | 60×60 | center | #b266ff | mku/fx_hw_recoil.png (15프레임) |
| `proj_seven_star_orb` | 칠성신의 법봉 (fx) | 9×9 | center | #ffe9a8 | mku/proj_seven_star_orb.png (1프레임) |
| `fx_seven_star_blast` | 칠성신의 법봉 (fx) | 30×30 | center | #ffe9a8 | mku/fx_seven_star_blast.png (1프레임) |
| `fx_judgment_beam` | 칠성신의 법봉 (fx) | 60×60 | center | #ffe9a8 | mku/fx_judgment_beam.png (1프레임) |
| `fx_judgment_sigil` | 칠성신의 법봉 (fx) | 80×80 | center | #ffe9a8 | mku/fx_judgment_sigil.png (1프레임) |
| `proj_denebola_shard` | 데네볼라의 사복검 (fx) 외 1곳 | 9×9 | center | #5ad0ff | mku/proj_denebola_shard.png (1프레임) |
| `fx_denebola_whip` | 데네볼라의 사복검 (fx) | 64×64 | center | #5ad0ff | mku/fx_denebola_whip.png (1프레임) |
| `projectile_player` | 플레이어 탄 | 3×3 | center | #fff3a0 | mku/projectile_player.png (1프레임) |
| `fx_melee_slash` | 근접 이펙트 (fx) | 20×20 | center | #ffffff | mku/fx_melee_slash.png (6프레임) |
| `fx_melee_slam` | 근접 이펙트 (fx) | 20×20 | center | #ffffff | mku/fx_melee_slam.png (8프레임) |
| `fx_melee_slash_big` | 근접 이펙트 (fx) | 24×24 | center | #ffffff | mku/fx_melee_slash_big.png (10프레임) |
| `fx_melee_slam_big` | 근접 이펙트 (fx) | 24×24 | center | #ffffff | mku/fx_melee_slam_big.png (5프레임) |
| `fx_buff_aura` | 근접 이펙트 (fx) | 22×22 | center | #ffffff | mku/fx_buff_aura.png (8프레임) |
| `fx_w_slash1` | 근접 이펙트 (slashTiers1) | 20×20 | center | #ffffff | mku/fx_w_slash1.png (12프레임) |
| `fx_w_slash2` | 근접 이펙트 (slashTiers2) | 20×20 | center | #ffffff | mku/fx_w_slash2.png (12프레임) |
| `fx_w_slash3` | 근접 이펙트 (slashTiers3) 외 1곳 | 20×20 | center | #ffffff | mku/fx_w_slash3.png (12프레임) |
| `fx_w_slash4` | 근접 이펙트 (slashTiers4) 외 1곳 | 20×20 | center | #ffffff | mku/fx_w_slash4.png (12프레임) |
| `fx_w_thrust1` | 근접 이펙트 (thrustTiers1) | 24×24 | center | #ffffff | mku/fx_w_thrust1.png (10프레임) |
| `fx_w_thrust2` | 근접 이펙트 (thrustTiers2) | 24×24 | center | #ffffff | mku/fx_w_thrust2.png (10프레임) |
| `fx_w_thrust3` | 근접 이펙트 (thrustTiers3) | 24×24 | center | #ffffff | mku/fx_w_thrust3.png (10프레임) |
| `fx_w_thrust4` | 근접 이펙트 (thrustTiers4) | 24×24 | center | #ffffff | mku/fx_w_thrust4.png (10프레임) |
| `fx_w_smash1` | 근접 이펙트 (smashTiers1) | 20×20 | center | #ffffff | mku/fx_w_smash1.png (15프레임) |
| `fx_w_smash2` | 근접 이펙트 (smashTiers2) | 20×20 | center | #ffffff | mku/fx_w_smash2.png (15프레임) |
| `fx_w_smash3` | 근접 이펙트 (smashTiers3) 외 1곳 | 20×20 | center | #ffffff | mku/fx_w_smash3.png (15프레임) |
| `fx_w_smash4` | 근접 이펙트 (smashTiers4) 외 1곳 | 20×20 | center | #ffffff | mku/fx_w_smash4.png (15프레임) |
| `fx_w_beam3` | 근접 이펙트 (beamTiers1) 외 1곳 | 12×12 | center | #ffffff | mku/fx_w_beam3.png (7프레임) |
| `fx_w_beam4` | 근접 이펙트 (beamTiers4) 외 1곳 | 12×12 | center | #ffffff | mku/fx_w_beam4.png (7프레임) |
| `fx_w_bullet1` | 근접 이펙트 (bulletTiers1) | 4×4 | center | #ffffff | mku/fx_w_bullet1.png (4프레임) |
| `fx_w_bullet2` | 근접 이펙트 (bulletTiers2) | 4×4 | center | #ffffff | mku/fx_w_bullet2.png (4프레임) |
| `fx_w_bullet3` | 근접 이펙트 (bulletTiers3) | 4×4 | center | #ffffff | mku/fx_w_bullet3.png (4프레임) |
| `fx_w_bullet4` | 근접 이펙트 (bulletTiers4) | 4×4 | center | #ffffff | mku/fx_w_bullet4.png (4프레임) |
| `fx_w_orb1` | 근접 이펙트 (orbTiers1) | 5×5 | center | #ffffff | mku/fx_w_orb1.png (7프레임) |
| `fx_w_orb2` | 근접 이펙트 (orbTiers2) | 5×5 | center | #ffffff | mku/fx_w_orb2.png (7프레임) |
| `fx_w_orb3` | 근접 이펙트 (orbTiers3) | 5×5 | center | #ffffff | mku/fx_w_orb3.png (7프레임) |
| `fx_w_orb4` | 근접 이펙트 (orbTiers4) | 5×5 | center | #ffffff | mku/fx_w_orb4.png (7프레임) |
| `fx_w_muzzle1` | 근접 이펙트 (muzzleTiers1) | 8×8 | center | #ffffff | mku/fx_w_muzzle1.png (5프레임) |
| `fx_w_muzzle2` | 근접 이펙트 (muzzleTiers2) | 8×8 | center | #ffffff | mku/fx_w_muzzle2.png (5프레임) |
| `fx_w_muzzle3` | 근접 이펙트 (muzzleTiers3) | 8×8 | center | #ffffff | mku/fx_w_muzzle3.png (5프레임) |
| `fx_w_muzzle4` | 근접 이펙트 (muzzleTiers4) | 8×8 | center | #ffffff | mku/fx_w_muzzle4.png (5프레임) |
| `enemy_bullet` | 적 탄 | 4×4 | center | #ff5a5a | mku/enemy_bullet.png (1프레임) |
| `fx_vessel_root_warn` | 마기 혈관수 (fx) | 40×40 | center | #b05aff | mku/fx_vessel_root_warn.png (2프레임) |
| `fx_vessel_root_hit` | 마기 혈관수 (fx) | 40×40 | center | #b05aff | mku/fx_vessel_root_hit.png (2프레임) |
| `fx_pulse_spike_warn` | 마기 맥동낭 (fx) | 32×32 | center | #b05aff | mku/fx_pulse_spike_warn.png (1프레임) |
| `fx_pulse_spike_hit` | 마기 맥동낭 (fx) | 32×32 | center | #b05aff | mku/fx_pulse_spike_hit.png (3프레임) |
| `fx_gaze_spike_warn` | 응시종 (fx) | 36×36 | center | #b05aff | mku/fx_gaze_spike_warn.png (2프레임) |
| `fx_gaze_spike_hit` | 응시종 (fx) | 36×36 | center | #b05aff | mku/fx_gaze_spike_hit.png (2프레임) |
| `fx_spore_shot` | 군집 폐포 (fx) | 5×5 | center | #c080ff | mku/fx_spore_shot.png (4프레임) |
| `fx_colony_gaze_warn` | 마기 군락체 (fx) | 28×28 | center | #b05aff | mku/fx_colony_gaze_warn.png (2프레임) |
| `fx_colony_gaze_hit` | 마기 군락체 (fx) | 28×28 | center | #b05aff | mku/fx_colony_gaze_hit.png (2프레임) |
| `fx_colony_root_warn` | 마기 군락체 (fx) | 40×40 | center | #b05aff | mku/fx_colony_root_warn.png (2프레임) |
| `fx_colony_root_hit` | 마기 군락체 (fx) | 40×40 | center | #b05aff | mku/fx_colony_root_hit.png (2프레임) |
| `fx_mim_drone` | 헥타르 학파 연구원 미모사 (drone) | 16×16 | center | #7ae0ff | mku/fx_mim_drone.png (1프레임) |
| `fx_mim_shot` | 헥타르 학파 연구원 미모사 (shot) | 16×16 | center | #7ae0ff | mku/fx_mim_shot.png (14프레임) |
| `fx_mim_cube` | 헥타르 학파 연구원 미모사 (cube) | 16×16 | center | #7ae0ff | mku/fx_mim_cube.png (1프레임) |
| `fx_mim_slam` | 헥타르 학파 연구원 미모사 (slam) | 16×16 | center | #7ae0ff | mku/fx_mim_slam.png (23프레임) |
| `fx_mim_beam` | 헥타르 학파 연구원 미모사 (beam) | 16×16 | center | #7ae0ff | mku/fx_mim_beam.png (1프레임) |
| `fx_mim_reticle` | 헥타르 학파 연구원 미모사 (reticle) | 16×16 | center | #7ae0ff | mku/fx_mim_reticle.png (1프레임) |
| `fx_mim_cover` | 헥타르 학파 연구원 미모사 (cover) | 16×16 | center | #7ae0ff | mku/fx_mim_cover.png (1프레임) |
| `fx_mim_dome` | 헥타르 학파 연구원 미모사 (dome) | 16×16 | center | #7ae0ff | mku/fx_mim_dome.png (43프레임) |
| `fx_mim_emp` | 헥타르 학파 연구원 미모사 (emp) | 16×16 | center | #7ae0ff | mku/fx_mim_emp.png (31프레임) |
| `fx_mim_warp` | 헥타르 학파 연구원 미모사 (warp) | 16×16 | center | #7ae0ff | mku/fx_mim_warp.png (46프레임) |
| `fx_mim_rune` | 헥타르 학파 연구원 미모사 (rune) | 16×16 | center | #7ae0ff | mku/fx_mim_rune.png (72프레임) |

## enemy (20)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `enemy_tomakki` | 토마끼 외 1곳 | 8×8 | feet | #8fd16a | mku/enemy_tomakki.png (4프레임) |
| `enemy_gaedeulgae` | 개들개 | 11×11 | feet | #c9a24a | mku/enemy_gaedeulgae.png (5프레임) |
| `enemy_akgwi` | 악귀 | 15×15 | feet | #b0383a | mku/enemy_akgwi.png (6프레임) |
| `enemy_hectar_chief` | 헥타르 수석 연구원 외 1곳 | 36×36 | feet | #3a9aff | mku/enemy_hectar_chief.png (10프레임) |
| `fx_mim_pylon` | 역장 발생기 | 14×14 | feet | #7ae0ff | mku/fx_mim_pylon.png (1프레임) |
| `enemy_fusion_akgwi` | 소형 융합악귀 외 1곳 | 39×39 | feet | #c04070 | mku/enemy_fusion_akgwi.png (4프레임) |
| `enemy_ghost_shooter` | 유령 사수 | 14×14 | feet | #c0303a | mku/enemy_ghost_shooter.png (6프레임) |
| `enemy_training_dummy` | 연습 더미 외 1곳 | 24×24 | feet | #8a5ad9 | mku/enemy_training_dummy.png (1프레임) |
| `enemy_hectar_trooper` | 헥타르 전투원 | 12×12 | feet | #3a7bff | mku/enemy_hectar_trooper.png (6프레임) |
| `enemy_magi_beetle` | 마기갑충 | 15×15 | feet | #5a8a3a | mku/enemy_magi_beetle.png (10프레임) |
| `enemy_a_memory` | 어느 기억 | 16×16 | feet | #8a7ab0 | mku/enemy_a_memory.png (14프레임) |
| `enemy_ancient_one` | ██ | 18×18 | feet | #c8b8a0 | mku/enemy_ancient_one.png (12프레임) |
| `enemy_hatred_shard` | 증오의 파편 | 11×11 | feet | #ff3a4a | mku/enemy_hatred_shard.png (10프레임) |
| `enemy_executor` | 집행자 | 24×24 | feet | #a0a8b8 | mku/enemy_executor.png (13프레임) |
| `enemy_archon` | 집정관 | 22×22 | feet | #e8c860 | mku/enemy_archon.png (13프레임) |
| `enemy_vessel_tree` | 마기 혈관수 | 16×16 | feet | #8a3ad0 | mku/enemy_vessel_tree.png (16프레임) |
| `enemy_pulse_sac` | 마기 맥동낭 | 18×18 | feet | #8a3ad0 | mku/enemy_pulse_sac.png (16프레임) |
| `enemy_gaze_bell` | 응시종 | 13×13 | feet | #8a3ad0 | mku/enemy_gaze_bell.png (16프레임) |
| `enemy_cluster_alveoli` | 군집 폐포 | 16×16 | feet | #8a3ad0 | mku/enemy_cluster_alveoli.png (16프레임) |
| `enemy_magi_colony_fusion` | 마기 군락체 | 26×26 | feet | #8a3ad0 | mku/enemy_magi_colony_fusion.png (20프레임) |

## boss (28)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `boss_mimosa` | 헥타르 학파 연구원 미모사 | 30×18 | feet | #7ae0ff | mku/boss_mimosa.png (12프레임) |
| `enemy_acro_mimosa` | 아크로 미모사 | 18×30 | feet | #ff2a3a | mku/enemy_acro_mimosa.png (28프레임) |
| `enemy_electric_ring` | 전기환띠 | 42×42 | feet | #3a9ad9 | mku/enemy_electric_ring.png (6프레임) |
| `enemy_ancestor_echo` | 선조의 잔상 | 42×42 | feet | #b0583a | mku/enemy_ancestor_echo.png (16프레임) |
| `enemy_royal_mage` | 왕속특무 마기법사 외 1곳 | 33×33 | feet | #6a4ad9 | mku/enemy_royal_mage.png (8프레임) |
| `enemy_orion_crusader` | 오리온의 성전사 | 42×42 | feet | #d9c25a | mku/enemy_orion_crusader.png (16프레임) |
| `enemy_magi_golem` | 마기골렘 | 48×48 | feet | #8a6a4a | mku/enemy_magi_golem.png (10프레임) |
| `enemy_eclipse` | 식광 | 42×42 | feet | #c8a8ff | mku/enemy_eclipse.png (16프레임) |
| `enemy_magi_kaiser` | 마기카이저 | 51×51 | feet | #d02828 | mku/enemy_magi_kaiser.png (8프레임) |
| `enemy_fusion_akgwi_phase1` | 융합악귀 (1단계) | 39×39 | feet | #7a1f3a | — |
| `enemy_fusion_akgwi_phase2` | 융합악귀 (2단계) | 39×39 | feet | #7a1f3a | mku/enemy_fusion_akgwi_phase2.png (4프레임) |
| `enemy_electric_ring_phase1` | 전기환띠 (1단계) | 42×42 | feet | #3a9ad9 | — |
| `enemy_electric_ring_phase2` | 전기환띠 (2단계) | 42×42 | feet | #3a9ad9 | — |
| `enemy_hectar_chief_phase1` | 헥타르 수석 연구원 (1단계) | 36×36 | feet | #3a9aff | — |
| `enemy_hectar_chief_phase2` | 헥타르 수석 연구원 (2단계) | 36×36 | feet | #3a9aff | mku/enemy_hectar_chief_phase2.png (5프레임) |
| `enemy_magi_golem_phase1` | 마기골렘 (1단계) | 48×48 | feet | #8a6a4a | — |
| `enemy_magi_golem_phase2` | 마기골렘 (2단계) | 48×48 | feet | #8a6a4a | mku/enemy_magi_golem_phase2.png (9프레임) |
| `enemy_eclipse_phase1` | 식광 (1단계) | 42×42 | feet | #c8a8ff | — |
| `enemy_eclipse_phase2` | 식광 (2단계) | 42×42 | feet | #c8a8ff | mku/enemy_eclipse_phase2.png (24프레임) |
| `enemy_magi_kaiser_phase1` | 마기카이저 (1단계) | 51×51 | feet | #d02828 | mku/enemy_magi_kaiser_phase1.png (4프레임) |
| `enemy_magi_kaiser_phase2` | 마기카이저 (2단계) | 51×51 | feet | #d02828 | mku/enemy_magi_kaiser_phase2.png (36프레임) |
| `enemy_magi_kaiser_phase3` | 마기카이저 (3단계) | 51×51 | feet | #d02828 | mku/enemy_magi_kaiser_phase3.png (40프레임) |
| `enemy_ancestor_echo_phase1` | 선조의 잔상 (1단계) | 42×42 | feet | #b0583a | — |
| `enemy_ancestor_echo_phase2` | 선조의 잔상 (2단계) | 42×42 | feet | #b0583a | — |
| `enemy_royal_mage_phase1` | 왕속특무 마기법사 (1단계) | 33×33 | feet | #6a4ad9 | — |
| `enemy_royal_mage_phase2` | 왕속특무 마기법사 (2단계) | 33×33 | feet | #6a4ad9 | mku/enemy_royal_mage_phase2.png (36프레임) |
| `enemy_orion_crusader_phase1` | 오리온의 성전사 (1단계) | 42×42 | feet | #d9c25a | — |
| `enemy_orion_crusader_phase2` | 오리온의 성전사 (2단계) | 42×42 | feet | #d9c25a | — |

## prop (59)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `chest_weapon` | 무기 상자 | 14×14 | feet | #a07a3a | mku/chest_weapon.png (1프레임) |
| `chest_item` | 아이템 상자 | 14×14 | feet | #5a8ad9 | mku/chest_item.png (1프레임) |
| `chest_weapon_boss` | 보스 무기 상자 | 16×16 | feet | #8a1a24 | mku/chest_weapon_boss.png (1프레임) |
| `chest_item_boss` | 보스 아이템 상자 | 16×16 | feet | #4a2a8a | mku/chest_item_boss.png (1프레임) |
| `chest_weapon_basic` | 일반 무기 상자 | 14×14 | feet | #8a6a4a | mku/chest_weapon_basic.png (1프레임) |
| `chest_weapon_advanced` | 고급 무기 상자 | 14×14 | feet | #4a8ac0 | mku/chest_weapon_advanced.png (1프레임) |
| `chest_weapon_supreme` | 최고급 무기 상자 | 15×15 | feet | #e8be46 | mku/chest_weapon_supreme.png (1프레임) |
| `chest_weapon_legendary` | 전설 무기 상자 | 16×16 | feet | #b070ff | mku/chest_weapon_legendary.png (1프레임) |
| `merchant_stand` | 상인 진열대 | 12×12 | feet | #4a5a6a | mku/merchant_stand.png (1프레임) |
| `prop_combiner` | 아이템 조합기 | 16×20 | feet | #3a9ad9 | mku/prop_combiner.png (1프레임) |
| `spire_small` | 마기수집첨탑(소형) | 10×44 | feet | #15151c | mku/spire_small.png (1프레임) |
| `spire_medium` | 마기수집첨탑(중형) 외 1곳 | 16×48 | feet | #3a0e12 | mku/spire_medium.png (1프레임) |
| `prop_exit_portal` | 출구 포털 | 20×20 | feet | #5ae0ff | mku/prop_exit_portal.png (1프레임) |
| `prop_encounter_core` | 조우 칸 코어 | 14×14 | feet | #ffd23f | mku/prop_encounter_core.png (1프레임) |
| `obstacle_c1_0` | 지형지물 (1장) | 16×16 | feet | #0c0e14 | mku/obstacle_c1_0.png (1프레임) |
| `obstacle_c1_1` | 지형지물 (1장) | 16×16 | feet | #0c0e14 | mku/obstacle_c1_1.png (1프레임) |
| `obstacle_c1_2` | 지형지물 (1장) | 16×16 | feet | #0c0e14 | mku/obstacle_c1_2.png (1프레임) |
| `obstacle_c1_3` | 지형지물 (1장) | 16×16 | feet | #0c0e14 | mku/obstacle_c1_3.png (1프레임) |
| `obstacle_c1_4` | 지형지물 (1장) | 16×16 | feet | #0c0e14 | mku/obstacle_c1_4.png (1프레임) |
| `obstacle_c1_5` | 지형지물 (1장) | 16×16 | feet | #0c0e14 | mku/obstacle_c1_5.png (1프레임) |
| `decal_c1_0` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_0.png (1프레임) |
| `decal_c1_1` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_1.png (1프레임) |
| `decal_c1_2` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_2.png (1프레임) |
| `decal_c1_3` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_3.png (1프레임) |
| `decal_c1_4` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_4.png (1프레임) |
| `decal_c1_5` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_5.png (1프레임) |
| `decal_c1_6` | 바닥 장식 (1장) | 16×16 | feet | #2a2d36 | mku/decal_c1_6.png (1프레임) |
| `obstacle_c2_0` | 지형지물 (2장) | 16×16 | feet | #0c0e14 | mku/obstacle_c2_0.png (1프레임) |
| `obstacle_c2_1` | 지형지물 (2장) | 16×16 | feet | #0c0e14 | mku/obstacle_c2_1.png (1프레임) |
| `obstacle_c2_2` | 지형지물 (2장) | 16×16 | feet | #0c0e14 | mku/obstacle_c2_2.png (1프레임) |
| `obstacle_c2_3` | 지형지물 (2장) | 16×16 | feet | #0c0e14 | mku/obstacle_c2_3.png (1프레임) |
| `obstacle_c2_4` | 지형지물 (2장) | 16×16 | feet | #0c0e14 | mku/obstacle_c2_4.png (1프레임) |
| `obstacle_c2_5` | 지형지물 (2장) | 16×16 | feet | #0c0e14 | mku/obstacle_c2_5.png (1프레임) |
| `decal_c2_0` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_0.png (1프레임) |
| `decal_c2_1` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_1.png (1프레임) |
| `decal_c2_2` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_2.png (1프레임) |
| `decal_c2_3` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_3.png (1프레임) |
| `decal_c2_4` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_4.png (1프레임) |
| `decal_c2_5` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_5.png (1프레임) |
| `decal_c2_6` | 바닥 장식 (2장) | 16×16 | feet | #2a2d36 | mku/decal_c2_6.png (1프레임) |
| `obstacle_c3_0` | 지형지물 (3장) | 16×16 | feet | #0c0e14 | mku/obstacle_c3_0.png (1프레임) |
| `obstacle_c3_1` | 지형지물 (3장) | 16×16 | feet | #0c0e14 | mku/obstacle_c3_1.png (1프레임) |
| `obstacle_c3_2` | 지형지물 (3장) | 16×16 | feet | #0c0e14 | mku/obstacle_c3_2.png (1프레임) |
| `obstacle_c3_3` | 지형지물 (3장) | 16×16 | feet | #0c0e14 | mku/obstacle_c3_3.png (1프레임) |
| `obstacle_c3_4` | 지형지물 (3장) | 16×16 | feet | #0c0e14 | mku/obstacle_c3_4.png (1프레임) |
| `obstacle_c3_5` | 지형지물 (3장) | 16×16 | feet | #0c0e14 | mku/obstacle_c3_5.png (1프레임) |
| `decal_c3_0` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_0.png (1프레임) |
| `decal_c3_1` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_1.png (1프레임) |
| `decal_c3_2` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_2.png (1프레임) |
| `decal_c3_3` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_3.png (1프레임) |
| `decal_c3_4` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_4.png (1프레임) |
| `decal_c3_5` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_5.png (1프레임) |
| `decal_c3_6` | 바닥 장식 (3장) | 16×16 | feet | #2a2d36 | mku/decal_c3_6.png (1프레임) |
| `prop_vending` | 물약 자판기 | 22×32 | feet | #3a7bff | mku/prop_vending.png (1프레임) |
| `prop_crate` | 부서지는 상자 | 14×14 | feet | #a07a3a | mku/prop_crate.png (1프레임) |
| `prop_barrel` | 폭발 통 | 14×14 | feet | #c8402a | mku/prop_barrel.png (1프레임) |
| `prop_statue_heal` | 석상 (heal) | 16×16 | feet | #e23a4c | mku/prop_statue_heal.png (1프레임) |
| `prop_statue_energy` | 석상 (energy) | 16×16 | feet | #3fc8e0 | mku/prop_statue_energy.png (1프레임) |
| `prop_statue_sanity` | 석상 (sanity) | 16×16 | feet | #b48aff | mku/prop_statue_sanity.png (1프레임) |

## pickup (3)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `pickup_energy` | 에너지 구슬 | 4×4 | center | #3fc8e0 | mku/pickup_energy.png (1프레임) |
| `pickup_coin` | 마기 입자 | 4×4 | center | #ffd23f | mku/pickup_coin.png (1프레임) |
| `pickup_potion` | 회복 물약 | 9×12 | center | #e23a4c | mku/pickup_potion.png (1프레임) |

## skill (285)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `skill_turret1` | 마기 자동포탑 (turret1) | 8×8 | center | #4fb3d9 | mku/skill_turret1.png (1프레임) |
| `skill_turret2` | 마기 자동포탑 (turret2) | 8×8 | center | #4fb3d9 | mku/skill_turret2.png (1프레임) |
| `skill_turret3` | 마기 자동포탑 (turret3) | 8×8 | center | #4fb3d9 | mku/skill_turret3.png (1프레임) |
| `skill_turret1_head` | 마기 자동포탑 (turretHead1) | 8×8 | center | #8fd3f0 | mku/skill_turret1_head.png (1프레임) |
| `skill_turret2_head` | 마기 자동포탑 (turretHead2) | 8×8 | center | #8fd3f0 | mku/skill_turret2_head.png (1프레임) |
| `skill_turret3_head` | 마기 자동포탑 (turretHead3) | 8×8 | center | #8fd3f0 | mku/skill_turret3_head.png (1프레임) |
| `skill_bigturret_idle` | 마기 자동포탑 (bigIdle) | 16×16 | center | #8ae0ff | mku/skill_bigturret_idle.png (6프레임) |
| `skill_bigturret_rapid` | 마기 자동포탑 (bigRapid) | 16×16 | center | #8ae0ff | mku/skill_bigturret_rapid.png (6프레임) |
| `skill_bigturret_laser` | 마기 자동포탑 (bigLaser) | 16×16 | center | #8ae0ff | mku/skill_bigturret_laser.png (4프레임) |
| `skill_bigturret_shell` | 마기 자동포탑 (bigShell) | 16×16 | center | #8ae0ff | mku/skill_bigturret_shell.png (6프레임) |
| `skill_bigturret_bullet` | 마기 자동포탑 (bullet) | 3×3 | center | #8ae0ff | mku/skill_bigturret_bullet.png (3프레임) |
| `skill_bigturret_beam` | 마기 자동포탑 (beam) | 6×6 | center | #8ae0ff | mku/skill_bigturret_beam.png (1프레임) |
| `skill_bigturret_shot` | 마기 자동포탑 (shell) | 5×5 | center | #ffb04a | mku/skill_bigturret_shot.png (4프레임) |
| `skill_bigturret_blast` | 마기 자동포탑 (blast) | 20×20 | center | #8ae0ff | mku/skill_bigturret_blast.png (8프레임) |
| `skill_bigturret_hit` | 마기 자동포탑 (hit) | 12×12 | center | #8ae0ff | mku/skill_bigturret_hit.png (7프레임) |
| `skill_mine1` | 마기 지뢰 (mine1) | 5×5 | center | #d9a03b | mku/skill_mine1.png (1프레임) |
| `skill_mine2` | 마기 지뢰 (mine2) | 5×5 | center | #d9a03b | mku/skill_mine2.png (1프레임) |
| `skill_mine3` | 마기 지뢰 (mine3) | 5×5 | center | #d9a03b | mku/skill_mine3.png (1프레임) |
| `skill_mine_blast1` | 마기 지뢰 (blast1) | 20×20 | center | #d9a03b | mku/skill_mine_blast1.png (6프레임) |
| `skill_mine_blast2` | 마기 지뢰 (blast2) | 20×20 | center | #d9a03b | mku/skill_mine_blast2.png (6프레임) |
| `skill_mine_blast3` | 마기 지뢰 (blast3) | 20×20 | center | #d9a03b | mku/skill_mine_blast3.png (6프레임) |
| `skill_chainmine_idle` | 마기 지뢰 (chainMine) | 5×5 | center | #ff6ad9 | mku/skill_chainmine_idle.png (4프레임) |
| `skill_chainmine_trigger` | 마기 지뢰 (chainTrigger) | 8×8 | center | #ff6ad9 | mku/skill_chainmine_trigger.png (3프레임) |
| `skill_chainmine_blast` | 마기 지뢰 (chainBlast) | 24×24 | center | #ff6ad9 | mku/skill_chainmine_blast.png (8프레임) |
| `skill_chainmine_link` | 마기 지뢰 (chainLink) | 8×8 | center | #ff6ad9 | mku/skill_chainmine_link.png (3프레임) |
| `skill_chainmine_mini` | 마기 지뢰 (chainMini) | 5×5 | center | #ff6ad9 | mku/skill_chainmine_mini.png (10프레임) |
| `skill_chainmine_ring` | 마기 지뢰 (chainRing) | 16×16 | center | #ff6ad9 | mku/skill_chainmine_ring.png (8프레임) |
| `skill_antimatter_charge1` | 반물질포 (charge1) | 4×4 | center | #c98aff | mku/skill_antimatter_charge1.png (1프레임) |
| `skill_antimatter_charge2` | 반물질포 (charge2) | 4×4 | center | #c98aff | mku/skill_antimatter_charge2.png (1프레임) |
| `skill_antimatter_charge3` | 반물질포 (charge3) | 4×4 | center | #c98aff | mku/skill_antimatter_charge3.png (1프레임) |
| `skill_antimatter_shell1` | 반물질포 (shell1) | 9×9 | center | #a05ad9 | mku/skill_antimatter_shell1.png (1프레임) |
| `skill_antimatter_shell2` | 반물질포 (shell2) | 9×9 | center | #a05ad9 | mku/skill_antimatter_shell2.png (1프레임) |
| `skill_antimatter_shell3` | 반물질포 (shell3) | 9×9 | center | #a05ad9 | mku/skill_antimatter_shell3.png (1프레임) |
| `skill_antimatter_blast1` | 반물질포 (blast1) | 20×20 | center | #a05ad9 | mku/skill_antimatter_blast1.png (1프레임) |
| `skill_antimatter_blast2` | 반물질포 (blast2) | 20×20 | center | #a05ad9 | mku/skill_antimatter_blast2.png (1프레임) |
| `skill_antimatter_blast3` | 반물질포 (blast3) | 20×20 | center | #a05ad9 | mku/skill_antimatter_blast3.png (1프레임) |
| `skill_antimatter_collapse` | 반물질포 (collapse) | 20×20 | center | #a05ad9 | mku/skill_antimatter_collapse.png (4프레임) |
| `skill_antimatter_chargeA` | 반물질포 (chargeA) | 8×8 | center | #c98aff | mku/skill_antimatter_chargeA.png (6프레임) |
| `skill_antimatter_trailA` | 반물질포 (trailA) | 9×9 | center | #a05ad9 | mku/skill_antimatter_trailA.png (4프레임) |
| `skill_antimatter_impactA` | 반물질포 (impactA) | 20×20 | center | #a05ad9 | mku/skill_antimatter_impactA.png (3프레임) |
| `skill_field1` | 마기역장 (shield1) | 24×24 | center | #8aa4c8 | mku/skill_field1.png (1프레임) |
| `skill_field2` | 마기역장 (shield2) | 24×24 | center | #8aa4c8 | mku/skill_field2.png (1프레임) |
| `skill_field3` | 마기역장 (shield3) | 24×24 | center | #8aa4c8 | mku/skill_field3.png (1프레임) |
| `skill_fieldA_spawn` | 마기역장 (spawnA) | 24×24 | center | #8aa4c8 | mku/skill_fieldA_spawn.png (5프레임) |
| `skill_fieldA_loop` | 마기역장 (loopA) | 24×24 | center | #8aa4c8 | mku/skill_fieldA_loop.png (8프레임) |
| `skill_fieldA_end` | 마기역장 (endA) | 24×24 | center | #8aa4c8 | mku/skill_fieldA_end.png (5프레임) |
| `skill_fieldA_contact` | 마기역장 (contactA) | 12×12 | center | #8aa4c8 | mku/skill_fieldA_contact.png (8프레임) |
| `skill_fieldA_hex` | 마기역장 (hexA) | 10×10 | center | #8aa4c8 | mku/skill_fieldA_hex.png (1프레임) |
| `skill_fieldA_deflect` | 마기역장 (deflectA) | 10×10 | center | #8aa4c8 | mku/skill_fieldA_deflect.png (5프레임) |
| `skill_rail_beam1` | 레일건 (beam1) | 8×8 | center | #6a9cff | mku/skill_rail_beam1.png (1프레임) |
| `skill_rail_beam2` | 레일건 (beam2) | 8×8 | center | #6a9cff | mku/skill_rail_beam2.png (1프레임) |
| `skill_rail_beam3` | 레일건 (beam3) 외 1곳 | 8×8 | center | #6a9cff | mku/skill_rail_beam3.png (1프레임) |
| `skill_rail_hit` | 레일건 (hit) | 10×10 | center | #6a9cff | mku/skill_rail_hit.png (1프레임) |
| `skill_rail_charge` | 레일건 (charge) 외 1곳 | 8×8 | center | #6a9cff | mku/skill_rail_charge.png (1프레임) |
| `skill_rail_end` | 레일건 (end) 외 1곳 | 10×10 | center | #6a9cff | mku/skill_rail_end.png (1프레임) |
| `skill_rail_wave` | 레일건 (wave) 외 1곳 | 12×12 | center | #6a9cff | mku/skill_rail_wave.png (1프레임) |
| `skill_rail_mark` | 레일건 (mark) | 8×8 | center | #6a9cff | mku/skill_rail_mark.png (1프레임) |
| `skill_railA_charge` | 레일건 (chargeA) | 10×10 | center | #6a9cff | mku/skill_railA_charge.png (8프레임) |
| `skill_railA_muzzle` | 레일건 (muzzleA) | 12×12 | center | #6a9cff | mku/skill_railA_muzzle.png (7프레임) |
| `skill_railA_hit` | 레일건 (hitA) | 10×10 | center | #6a9cff | mku/skill_railA_hit.png (7프레임) |
| `skill_railA_burst` | 레일건 (burstA) | 16×16 | center | #6a9cff | mku/skill_railA_burst.png (8프레임) |
| `skill_railA_chain` | 레일건 (chainA) | 8×8 | center | #6a9cff | mku/skill_railA_chain.png (7프레임) |
| `skill_drone1` | 전투 드론 (drone1) | 5×5 | center | #5ad9c0 | mku/skill_drone1.png (1프레임) |
| `skill_drone2` | 전투 드론 (drone2) | 5×5 | center | #5ad9c0 | mku/skill_drone2.png (1프레임) |
| `skill_drone3` | 전투 드론 (drone3) | 5×5 | center | #5ad9c0 | mku/skill_drone3.png (1프레임) |
| `skill_swarm_idle` | 전투 드론 (swarmIdle) | 8×8 | center | #5ad9c0 | mku/skill_swarm_idle.png (8프레임) |
| `skill_swarm_move` | 전투 드론 (swarmMove) | 8×8 | center | #5ad9c0 | mku/skill_swarm_move.png (8프레임) |
| `skill_swarm_charge` | 전투 드론 (swarmCharge) | 8×8 | center | #5ad9c0 | mku/skill_swarm_charge.png (8프레임) |
| `skill_swarm_laser` | 전투 드론 (swarmLaser) | 8×8 | center | #5ad9c0 | mku/skill_swarm_laser.png (5프레임) |
| `skill_swarm_shot` | 전투 드론 (shot) | 3×3 | center | #5ad9c0 | mku/skill_swarm_shot.png (3프레임) |
| `skill_subject1` | 불안정 실험체 (subject1) | 10×10 | center | #9ad94a | mku/skill_subject1.png (1프레임) |
| `skill_subject2` | 불안정 실험체 (subject2) | 10×10 | center | #9ad94a | mku/skill_subject2.png (1프레임) |
| `skill_subject3` | 불안정 실험체 (subject3) | 10×10 | center | #9ad94a | mku/skill_subject3.png (1프레임) |
| `skill_corrupt_mark2` | 불안정 실험체 (aura2) 외 1곳 | 12×12 | center | #9ad94a | mku/skill_corrupt_mark2.png (1프레임) |
| `skill_corrupt_mark3` | 불안정 실험체 (aura3) 외 1곳 | 12×12 | center | #9ad94a | mku/skill_corrupt_mark3.png (1프레임) |
| `skill_acro_spawn` | 불안정 실험체 (spawn) 외 1곳 | 13×13 | center | #9ad94a | mku/skill_acro_spawn.png (4프레임) |
| `skill_acro_bullet` | 불안정 실험체 (bullet) 외 2곳 | 7×7 | center | #9ad94a | mku/skill_acro_bullet.png (3프레임) |
| `skill_acro_shard` | 불안정 실험체 (shard) 외 2곳 | 15×15 | center | #9ad94a | mku/skill_acro_shard.png (4프레임) |
| `skill_acro_blast` | 불안정 실험체 (blast) 외 4곳 | 20×20 | center | #9ad94a | mku/skill_acro_blast.png (7프레임) |
| `skill_acro_flash` | 불안정 실험체 (flash) 외 4곳 | 8×8 | center | #9ad94a | mku/skill_acro_flash.png (3프레임) |
| `skill_specimen_spawn` | 불안정 실험체 (spawnA) | 14×14 | center | #9ad94a | mku/skill_specimen_spawn.png (7프레임) |
| `skill_specimen_idle` | 불안정 실험체 (idleA) | 10×10 | center | #9ad94a | mku/skill_specimen_idle.png (7프레임) |
| `skill_specimen_move` | 불안정 실험체 (moveA) | 10×10 | center | #9ad94a | mku/skill_specimen_move.png (6프레임) |
| `skill_specimen_attack` | 불안정 실험체 (attackA) | 12×12 | center | #9ad94a | mku/skill_specimen_attack.png (4프레임) |
| `skill_specimen_power` | 불안정 실험체 (powerA) | 11×11 | center | #9ad94a | mku/skill_specimen_power.png (1프레임) |
| `skill_specimen_variant` | 불안정 실험체 (variantA) | 14×14 | center | #9ad94a | mku/skill_specimen_variant.png (3프레임) |
| `skill_specimen_death` | 불안정 실험체 (deathA) | 14×14 | center | #9ad94a | mku/skill_specimen_death.png (6프레임) |
| `skill_corrupt_mark1` | 마기 변질 (mark1) | 12×12 | center | #c83a5a | mku/skill_corrupt_mark1.png (1프레임) |
| `skill_corrupt_smoke` | 마기 변질 (smoke) | 20×20 | center | #c83a5a | mku/skill_corrupt_smoke.png (6프레임) |
| `skill_acro_pull` | 마기 변질 (pull) 외 1곳 | 18×18 | center | #c83a5a | mku/skill_acro_pull.png (5프레임) |
| `skill_acro_dispel` | 마기 변질 (end) 외 1곳 | 17×17 | center | #c83a5a | mku/skill_acro_dispel.png (4프레임) |
| `skill_corruptA_shot` | 마기 변질 (shotA) | 20×20 | center | #c83a5a | mku/skill_corruptA_shot.png (9프레임) |
| `skill_corruptA_mark` | 마기 변질 (markA) | 12×12 | center | #c83a5a | mku/skill_corruptA_mark.png (8프레임) |
| `skill_corruptA_aura` | 마기 변질 (auraA) | 14×14 | center | #c83a5a | mku/skill_corruptA_aura.png (9프레임) |
| `skill_corruptA_attack` | 마기 변질 (attackA) | 14×14 | center | #c83a5a | mku/skill_corruptA_attack.png (6프레임) |
| `skill_corruptA_end` | 마기 변질 (endA) | 14×14 | center | #c83a5a | mku/skill_corruptA_end.png (9프레임) |
| `skill_experiment_laser` | 실험 병기 (laser) | 20×20 | center | #d9d03b | mku/skill_experiment_laser.png (1프레임) |
| `skill_acro_slice` | 실험 병기 (slice) | 18×18 | center | #d9d03b | mku/skill_acro_slice.png (4프레임) |
| `skill_pandora_shell` | 실험 병기 (shellA) | 6×6 | center | #d9d03b | mku/skill_pandora_shell.png (8프레임) |
| `skill_pandora_blast` | 실험 병기 (blastA) | 22×22 | center | #d9d03b | mku/skill_pandora_blast.png (6프레임) |
| `skill_pandora_burst` | 실험 병기 (burstA) | 20×20 | center | #d9d03b | mku/skill_pandora_burst.png (8프레임) |
| `skill_pandora_laser` | 실험 병기 (laserA) | 20×20 | center | #d9d03b | mku/skill_pandora_laser.png (8프레임) |
| `skill_pandora_shock` | 실험 병기 (shockA) | 20×20 | center | #d9d03b | mku/skill_pandora_shock.png (4프레임) |
| `skill_pandora_slice` | 실험 병기 (sliceA) | 20×20 | center | #d9d03b | mku/skill_pandora_slice.png (6프레임) |
| `skill_pandora_pull` | 실험 병기 (pullA) | 22×22 | center | #d9d03b | mku/skill_pandora_pull.png (6프레임) |
| `skill_wings_slash1` | 정화의 날개 (slash1) | 30×30 | center | #d93a3a | mku/skill_wings_slash1.png (16프레임) |
| `skill_wings_slash2` | 정화의 날개 (slash2) | 30×30 | center | #d93a3a | mku/skill_wings_slash2.png (16프레임) |
| `skill_wings_slash3` | 정화의 날개 (slash3) | 30×30 | center | #d93a3a | mku/skill_wings_slash3.png (16프레임) |
| `skill_wingsA_hit1` | 정화의 날개 (hit1A) | 30×30 | center | #d93a3a | mku/skill_wingsA_hit1.png (4프레임) |
| `skill_wingsA_hit2` | 정화의 날개 (hit2A) | 30×30 | center | #d93a3a | mku/skill_wingsA_hit2.png (4프레임) |
| `skill_wingsA_hit3` | 정화의 날개 (hit3A) | 35×35 | center | #d93a3a | mku/skill_wingsA_hit3.png (4프레임) |
| `skill_wingsA_bleed` | 정화의 날개 (bleedA) | 10×10 | center | #d93a3a | mku/skill_wingsA_bleed.png (6프레임) |
| `skill_wingsA_mark` | 정화의 날개 (markA) | 8×8 | center | #d93a3a | mku/skill_wingsA_mark.png (1프레임) |
| `skill_mk_morph1` | MK : 프로토타입 (morph1) | 19×19 | center | #d9783b | mku/skill_mk_morph1.png (4프레임) |
| `skill_mk_idle1` | MK : 프로토타입 (idle1) | 19×19 | center | #d9783b | mku/skill_mk_idle1.png (1프레임) |
| `skill_mk_move1` | MK : 프로토타입 (move1) | 19×19 | center | #d9783b | mku/skill_mk_move1.png (1프레임) |
| `skill_mk_punch1` | MK : 프로토타입 (punch1) | 19×19 | center | #d9783b | mku/skill_mk_punch1.png (1프레임) |
| `skill_mk_fist1` | MK : 프로토타입 (fist1) | 7×7 | center | #d9783b | mku/skill_mk_fist1.png (1프레임) |
| `skill_mk_morph2` | MK : 프로토타입 (morph2) | 19×19 | center | #d9783b | mku/skill_mk_morph2.png (4프레임) |
| `skill_mk_idle2` | MK : 프로토타입 (idle2) | 19×19 | center | #d9783b | mku/skill_mk_idle2.png (1프레임) |
| `skill_mk_move2` | MK : 프로토타입 (move2) | 19×19 | center | #d9783b | mku/skill_mk_move2.png (1프레임) |
| `skill_mk_punch2` | MK : 프로토타입 (punch2) | 19×19 | center | #d9783b | mku/skill_mk_punch2.png (1프레임) |
| `skill_mk_fist2` | MK : 프로토타입 (fist2) | 7×7 | center | #d9783b | mku/skill_mk_fist2.png (1프레임) |
| `skill_mk_morph3` | MK : 프로토타입 (morph3) | 19×19 | center | #d9783b | mku/skill_mk_morph3.png (4프레임) |
| `skill_mk_idle3` | MK : 프로토타입 (idle3) | 19×19 | center | #d9783b | mku/skill_mk_idle3.png (1프레임) |
| `skill_mk_move3` | MK : 프로토타입 (move3) | 19×19 | center | #d9783b | mku/skill_mk_move3.png (1프레임) |
| `skill_mk_punch3` | MK : 프로토타입 (punch3) | 19×19 | center | #d9783b | mku/skill_mk_punch3.png (1프레임) |
| `skill_mk_fist3` | MK : 프로토타입 (fist3) | 7×7 | center | #d9783b | mku/skill_mk_fist3.png (1프레임) |
| `skill_mkA_morph` | MK : 프로토타입 (morphA) | 20×20 | center | #d9783b | mku/skill_mkA_morph.png (6프레임) |
| `skill_mkA_idle` | MK : 프로토타입 (idleA) | 20×20 | center | #d9783b | mku/skill_mkA_idle.png (6프레임) |
| `skill_mkA_move` | MK : 프로토타입 (moveA) | 20×20 | center | #d9783b | mku/skill_mkA_move.png (6프레임) |
| `skill_mkA_punch` | MK : 프로토타입 (punchA) | 20×20 | center | #d9783b | mku/skill_mkA_punch.png (6프레임) |
| `skill_mkA_blast` | MK : 프로토타입 (blastPunchA) | 20×20 | center | #d9783b | mku/skill_mkA_blast.png (6프레임) |
| `skill_mkA_drain` | MK : 프로토타입 (drainA) | 20×20 | center | #d9783b | mku/skill_mkA_drain.png (6프레임) |
| `skill_mkA_release` | MK : 프로토타입 (releaseA) | 20×20 | center | #d9783b | mku/skill_mkA_release.png (6프레임) |
| `fx_kaiser_laser` | MK : 프로토타입 (laser) 외 1곳 | 60×60 | center | #d9783b | mku/fx_kaiser_laser.png (3프레임) |
| `skill_reduction_smoke` | 환원주의자 (smoke) | 12×12 | center | #5ad95a | mku/skill_reduction_smoke.png (1프레임) |
| `skill_reduction_unit` | 환원주의자 (unit) | 14×14 | center | #5ad95a | mku/skill_reduction_unit.png (1프레임) |
| `skill_bSlash_slashA` | 광란의 검격 (slashA) | 48×48 | center | #e07a2a | mku/skill_bSlash_slashA.png (34프레임) |
| `skill_bSlash_slash1` | 광란의 검격 (slash1) | 30×30 | center | #e07a2a | mku/skill_bSlash_slash1.png (12프레임) |
| `skill_bSlash_slash2` | 광란의 검격 (slash2) | 30×30 | center | #e07a2a | mku/skill_bSlash_slash2.png (12프레임) |
| `skill_bSlash_slash3` | 광란의 검격 (slash3) | 30×30 | center | #e07a2a | mku/skill_bSlash_slash3.png (12프레임) |
| `skill_bChain_chainA` | 사슬 투척 (chainA) | 48×48 | center | #e07a2a | mku/skill_bChain_chainA.png (25프레임) |
| `skill_bChain_chain1` | 사슬 투척 (chain1) | 12×12 | center | #e07a2a | mku/skill_bChain_chain1.png (35프레임) |
| `skill_bChain_chain2` | 사슬 투척 (chain2) | 12×12 | center | #e07a2a | mku/skill_bChain_chain2.png (36프레임) |
| `skill_bChain_chain3` | 사슬 투척 (chain3) | 12×12 | center | #e07a2a | mku/skill_bChain_chain3.png (38프레임) |
| `skill_bSlam_slam1` | 대지 파쇄 (slam1) | 48×48 | center | #e07a2a | mku/skill_bSlam_slam1.png (6프레임) |
| `skill_bSlam_slam2` | 대지 파쇄 (slam2) | 48×48 | center | #e07a2a | mku/skill_bSlam_slam2.png (6프레임) |
| `skill_bSlam_slam3` | 대지 파쇄 (slam3) | 48×48 | center | #e07a2a | mku/skill_bSlam_slam3.png (6프레임) |
| `skill_bWhirl_whirlA` | 소용돌이 (whirlA) | 48×48 | center | #e07a2a | mku/skill_bWhirl_whirlA.png (16프레임) |
| `ult_sweep_sweep` | 소용돌이 (shotA) 외 1곳 | 14×14 | center | #e07a2a | mku/ult_sweep_sweep.png (6프레임) |
| `skill_bWhirl_whirl1` | 소용돌이 (whirl1) | 48×48 | center | #e07a2a | mku/skill_bWhirl_whirl1.png (6프레임) |
| `skill_bWhirl_whirl2` | 소용돌이 (whirl2) | 48×48 | center | #e07a2a | mku/skill_bWhirl_whirl2.png (6프레임) |
| `skill_bWhirl_whirl3` | 소용돌이 (whirl3) | 48×48 | center | #e07a2a | mku/skill_bWhirl_whirl3.png (6프레임) |
| `skill_bShout_shout1` | 전장의 함성 (shout1) | 48×48 | center | #e07a2a | mku/skill_bShout_shout1.png (6프레임) |
| `skill_bShout_shout2` | 전장의 함성 (shout2) | 48×48 | center | #e07a2a | mku/skill_bShout_shout2.png (6프레임) |
| `skill_bShout_shout3` | 전장의 함성 (shout3) | 48×48 | center | #e07a2a | mku/skill_bShout_shout3.png (6프레임) |
| `skill_bHeart_heart1` | 끓어오르는 심장 (heart1) | 16×16 | center | #e07a2a | mku/skill_bHeart_heart1.png (12프레임) |
| `skill_bHeart_heart2` | 끓어오르는 심장 (heart2) | 16×16 | center | #e07a2a | mku/skill_bHeart_heart2.png (12프레임) |
| `skill_bHeart_heart3` | 끓어오르는 심장 (heart3) | 16×16 | center | #e07a2a | mku/skill_bHeart_heart3.png (12프레임) |
| `skill_pShield_shieldA` | 성스러운 방벽 (shieldA) | 20×20 | center | #e8d24a | mku/skill_pShield_shieldA.png (12프레임) |
| `skill_pShield_shield1` | 성스러운 방벽 (shield1) | 14×14 | center | #e8d24a | mku/skill_pShield_shield1.png (6프레임) |
| `skill_pShield_shield2` | 성스러운 방벽 (shield2) | 14×14 | center | #e8d24a | mku/skill_pShield_shield2.png (6프레임) |
| `skill_pShield_shield3` | 성스러운 방벽 (shield3) | 14×14 | center | #e8d24a | mku/skill_pShield_shield3.png (6프레임) |
| `skill_pOath_oathA` | 응징의 서약 (oathA) | 48×48 | center | #e8d24a | mku/skill_pOath_oathA.png (6프레임) |
| `skill_pOath_oath1` | 응징의 서약 (oath1) | 48×48 | center | #e8d24a | mku/skill_pOath_oath1.png (6프레임) |
| `skill_pOath_oath2` | 응징의 서약 (oath2) | 48×48 | center | #e8d24a | mku/skill_pOath_oath2.png (6프레임) |
| `skill_pOath_oath3` | 응징의 서약 (oath3) | 48×48 | center | #e8d24a | mku/skill_pOath_oath3.png (6프레임) |
| `skill_pAura_auraA` | 성역 오라 (auraA) | 48×48 | center | #e8d24a | mku/skill_pAura_auraA.png (6프레임) |
| `skill_pAura_aura1` | 성역 오라 (aura1) | 48×48 | center | #e8d24a | mku/skill_pAura_aura1.png (6프레임) |
| `skill_pAura_aura2` | 성역 오라 (aura2) | 48×48 | center | #e8d24a | mku/skill_pAura_aura2.png (6프레임) |
| `skill_pAura_aura3` | 성역 오라 (aura3) | 48×48 | center | #e8d24a | mku/skill_pAura_aura3.png (6프레임) |
| `skill_pSmite_smiteA` | 강타 (smiteA) | 30×30 | center | #ff5a2a | mku/skill_pSmite_smiteA.png (6프레임) |
| `skill_pSmite_smite1` | 강타 (smite1) | 30×30 | center | #e8d24a | mku/skill_pSmite_smite1.png (6프레임) |
| `skill_pSmite_smite2` | 강타 (smite2) | 30×30 | center | #e8d24a | mku/skill_pSmite_smite2.png (6프레임) |
| `skill_pSmite_smite3` | 강타 (smite3) | 30×30 | center | #e8d24a | mku/skill_pSmite_smite3.png (6프레임) |
| `skill_pSwords_swordA` | 성검 (swordA) | 24×24 | center | #e8d24a | mku/skill_pSwords_swordA.png (6프레임) |
| `skill_pSwords_pegasusA` | 성검 (pegasusA) | 40×40 | center | #f0f0ff | mku/skill_pSwords_pegasusA.png (6프레임) |
| `skill_pSwords_sword1` | 성검 (sword1) | 24×24 | center | #e8d24a | mku/skill_pSwords_sword1.png (6프레임) |
| `skill_pSwords_sword2` | 성검 (sword2) | 24×24 | center | #e8d24a | mku/skill_pSwords_sword2.png (6프레임) |
| `skill_pSwords_sword3` | 성검 (sword3) | 24×24 | center | #e8d24a | mku/skill_pSwords_sword3.png (6프레임) |
| `skill_pPrayer_prayerA` | 회생의 기도 (prayerA) | 32×32 | center | #e02a2a | mku/skill_pPrayer_prayerA.png (6프레임) |
| `skill_pPrayer_prayer1` | 회생의 기도 (prayer1) | 32×32 | center | #e8d24a | mku/skill_pPrayer_prayer1.png (6프레임) |
| `skill_pPrayer_prayer2` | 회생의 기도 (prayer2) | 32×32 | center | #e8d24a | mku/skill_pPrayer_prayer2.png (6프레임) |
| `skill_pPrayer_prayer3` | 회생의 기도 (prayer3) | 32×32 | center | #e8d24a | mku/skill_pPrayer_prayer3.png (6프레임) |
| `fx_awk_ember` | 화염구 (ember) | 14×14 | center | #ff6a2a | mku/fx_awk_ember.png (5프레임) |
| `skill_mage_fireball` | 화염구 (ball) | 24×24 | center | #ff6a2a | mku/skill_mage_fireball.png (1프레임) |
| `fx_mage_fireball` | 화염구 (ballGlow) 외 1곳 | 24×24 | center | #ff6a2a | mku/fx_mage_fireball.png (22프레임) |
| `fx_mage_fire_blast` | 화염구 (blast) 외 2곳 | 48×48 | center | #ff6a2a | mku/fx_mage_fire_blast.png (23프레임) |
| `fx_awk_fire_zone` | 화염벽 (zone) | 24×24 | center | #ff6a2a | mku/fx_awk_fire_zone.png (9프레임) |
| `fx_awk_ice_shatter` | 빙창 (shatter) | 60×60 | center | #5ad0f0 | mku/fx_awk_ice_shatter.png (9프레임) |
| `skill_mage_ice_spear` | 빙창 (spear) | 42×42 | center | #5ad0f0 | mku/skill_mage_ice_spear.png (1프레임) |
| `fx_mage_ice_spear` | 빙창 (spearGlow) 외 1곳 | 42×42 | center | #5ad0f0 | mku/fx_mage_ice_spear.png (14프레임) |
| `fx_mage_ice_burst` | 빙창 (hit) 외 2곳 | 26×26 | center | #5ad0f0 | mku/fx_mage_ice_burst.png (20프레임) |
| `fx_awk_ring_cold` | 얼음 보주 (wave) | 120×120 | center | #5ad0f0 | mku/fx_awk_ring_cold.png (10프레임) |
| `fx_awk_blizzard` | 얼음 보주 (blizzard) | 88×88 | center | #5ad0f0 | mku/fx_awk_blizzard.png (5프레임) |
| `skill_mage_ice_orb` | 얼음 보주 (orb) | 18×18 | center | #5ad0f0 | mku/skill_mage_ice_orb.png (1프레임) |
| `fx_mage_ice_orb` | 얼음 보주 (orbGlow) | 18×18 | center | #5ad0f0 | mku/fx_mage_ice_orb.png (43프레임) |
| `skill_mage_ice_shard` | 얼음 보주 (shard) | 12×12 | center | #5ad0f0 | mku/skill_mage_ice_shard.png (1프레임) |
| `fx_awk_thundercloud` | 뇌격 (cloud) | 56×56 | center | #ffd83a | mku/fx_awk_thundercloud.png (5프레임) |
| `fx_awk_thunder_strike` | 뇌격 (strike) | 56×56 | center | #ffd83a | mku/fx_awk_thunder_strike.png (5프레임) |
| `fx_mage_bolt` | 뇌격 (bolt) 외 1곳 | 10×10 | center | #ffd83a | mku/fx_mage_bolt.png (7프레임) |
| `fx_mage_zap` | 뇌격 (zap) 외 1곳 | 22×22 | center | #ffd83a | mku/fx_mage_zap.png (17프레임) |
| `fx_awk_orb_fire` | 원소 가호 (orbFire) | 16×16 | center | #ff6a2a | mku/fx_awk_orb_fire.png (5프레임) |
| `fx_awk_orb_ice` | 원소 가호 (orbIce) | 16×16 | center | #5ad0f0 | mku/fx_awk_orb_ice.png (5프레임) |
| `fx_awk_orb_lightning` | 원소 가호 (orbLightning) | 16×16 | center | #ffd83a | mku/fx_awk_orb_lightning.png (5프레임) |
| `fx_awk_ward_burst` | 원소 가호 (burst) | 110×110 | center | #ffffff | mku/fx_awk_ward_burst.png (10프레임) |
| `fx_mage_ward` | 원소 가호 (aura) | 30×30 | center | #ff9a4a | mku/fx_mage_ward.png (72프레임) |
| `proj_hwk_lance` | 마기탄 (big) | 30×30 | center | #b266ff | mku/proj_hwk_lance.png (1프레임) |
| `fx_hwk_ring` | 마기탄 (spark) 외 3곳 | 26×26 | center | #e0b3ff | mku/fx_hwk_ring.png (10프레임) |
| `fx_hw_blast` | 마기탄 (bigBlast) 외 2곳 | 40×40 | center | #b266ff | mku/fx_hw_blast.png (23프레임) |
| `fx_summon_will_shot` | 마기탄 (shot) 외 1곳 | 10×10 | center | #e0b3ff | mku/fx_summon_will_shot.png (5프레임) |
| `fx_hwk_portal` | 마기 분출 (portal) 외 1곳 | 32×32 | center | #b266ff | mku/fx_hwk_portal.png (1프레임) |
| `fx_hw_beam` | 마기 분출 (beam) 외 2곳 | 12×12 | center | #b266ff | mku/fx_hw_beam.png (7프레임) |
| `fx_hwk_stun` | 마기 파동 (stun) | 22×22 | center | #ffe36e | mku/fx_hwk_stun.png (36프레임) |
| `fx_hw_wave` | 마기 파동 (wave) | 60×60 | center | #b266ff | mku/fx_hw_wave.png (12프레임) |
| `proj_hwk_orb_dark` | 마기 응축구 (orbDark) | 20×20 | center | #7a3fd1 | mku/proj_hwk_orb_dark.png (1프레임) |
| `proj_hwk_orb_bright` | 마기 응축구 (orbBright) | 20×20 | center | #e0b3ff | mku/proj_hwk_orb_bright.png (1프레임) |
| `fx_hwk_implosion` | 마기 응축구 (implosion) | 140×140 | center | #b266ff | mku/fx_hwk_implosion.png (17프레임) |
| `skill_hw_condenser` | 마기 응축구 (orb) | 20×20 | center | #b266ff | mku/skill_hw_condenser.png (1프레임) |
| `fx_hw_orb` | 마기 응축구 (orbGlow) 외 1곳 | 20×20 | center | #b266ff | mku/fx_hw_orb.png (43프레임) |
| `fx_hwk_zone` | 마기 기둥 (zone) | 24×24 | center | #b266ff | mku/fx_hwk_zone.png (9프레임) |
| `fx_hw_pillar` | 마기 기둥 (pillar) | 40×40 | center | #b266ff | mku/fx_hw_pillar.png (35프레임) |
| `fx_hw_pillar_column` | 마기 기둥 (column) | 40×40 | center | #b266ff | mku/fx_hw_pillar_column.png (1프레임) |
| `fx_hw_pillar_crater` | 마기 기둥 (crater) 외 1곳 | 64×64 | center | #b266ff | mku/fx_hw_pillar_crater.png (1프레임) |
| `fx_hwk_mark` | 순간이동 (mark) | 40×40 | center | #b266ff | mku/fx_hwk_mark.png (72프레임) |
| `fx_golem_ruin_beam` | 집행 의지체 (ruinBeam) 외 1곳 | 14×14 | center | #b266ff | mku/fx_golem_ruin_beam.png (1프레임) |
| `summon_will_construct` | 집행 의지체 (will) 외 1곳 | 18×40 | center | #b266ff | mku/summon_will_construct.png (8프레임) |
| `summon_magi_soldier` | 집행 의지체 (soldier) | 18×40 | center | #2c1a45 | mku/summon_magi_soldier.png (9프레임) |
| `summon_imitation_golem` | 집행 의지체 (golem) | 34×60 | center | #6a6a78 | mku/summon_imitation_golem.png (9프레임) |
| `fx_summon_will_hit` | 집행 의지체 (willHit) | 24×24 | center | #b266ff | mku/fx_summon_will_hit.png (2프레임) |
| `fx_summon_soldier_thrust` | 집행 의지체 (soldierThrust) | 28×28 | center | #b266ff | mku/fx_summon_soldier_thrust.png (4프레임) |
| `fx_summon_soldier_burst` | 집행 의지체 (soldierBurst) | 32×32 | center | #b266ff | mku/fx_summon_soldier_burst.png (5프레임) |
| `fx_summon_golem_crush` | 집행 의지체 (golemCrush) | 48×48 | center | #6a6a78 | mku/fx_summon_golem_crush.png (5프레임) |
| `fx_summon_golem_shell` | 집행 의지체 (golemShell) | 40×40 | center | #b266ff | mku/fx_summon_golem_shell.png (5프레임) |
| `fx_awk_cycle_ring` | 원소 순환 (ring) | 48×48 | center | #ffd27a | mku/fx_awk_cycle_ring.png (12프레임) |
| `fx_awk_ring_gold` | 원소 순환 (refund) 외 1곳 | 90×90 | center | #ffd27a | mku/fx_awk_ring_gold.png (10프레임) |
| `summon_spirit_fire2` | 순수 전개 (fire2) | 18×26 | center | #ff6a2a | mku/summon_spirit_fire2.png (1프레임) |
| `summon_spirit_ice2` | 순수 전개 (ice2) | 18×26 | center | #5ad0f0 | mku/summon_spirit_ice2.png (1프레임) |
| `summon_spirit_lightning2` | 순수 전개 (lightning2) | 18×26 | center | #ffd83a | mku/summon_spirit_lightning2.png (1프레임) |
| `summon_spirit_magi2` | 순수 전개 (magi2) | 18×26 | center | #b266ff | mku/summon_spirit_magi2.png (1프레임) |
| `summon_spirit_fire` | 순수 전개 (fire) | 14×20 | center | #ff6a2a | mku/summon_spirit_fire.png (1프레임) |
| `summon_spirit_ice` | 순수 전개 (ice) | 14×20 | center | #5ad0f0 | mku/summon_spirit_ice.png (1프레임) |
| `summon_spirit_lightning` | 순수 전개 (lightning) | 14×20 | center | #ffd83a | mku/summon_spirit_lightning.png (1프레임) |
| `summon_spirit_magi` | 순수 전개 (magi) | 14×20 | center | #b266ff | mku/summon_spirit_magi.png (1프레임) |
| `fx_first_law_core` | 열역학 제1법칙 (particle) | 8×8 | center | #ff9a3c | mku/fx_first_law_core.png (9프레임) |
| `fx_first_law_blast` | 열역학 제1법칙 (blast) | 40×40 | center | #ff9a3c | mku/fx_first_law_blast.png (23프레임) |
| `fx_hwk_burst` | 기본적 마기 운용 (blast) 외 1곳 | 80×80 | center | #9a8aff | mku/fx_hwk_burst.png (23프레임) |
| `fx_bolt_strike` | 벼락 (skyBolt) | 60×60 | center | #9ac8ff | mku/fx_bolt_strike.png (34프레임) |
| `ult_cut1` | 벼락 (cut1) | 20×20 | center | #6a9cff | mku/ult_cut1.png (1프레임) |
| `ult_cut2` | 벼락 (cut2) | 20×20 | center | #6a9cff | mku/ult_cut2.png (1프레임) |
| `ult_cut3` | 벼락 (cut3) | 20×20 | center | #6a9cff | mku/ult_cut3.png (1프레임) |
| `ult_cut4` | 벼락 (cut4) | 20×20 | center | #6a9cff | mku/ult_cut4.png (1프레임) |
| `ult_kera_slash` | 벼락 (slash) | 20×20 | center | #6a9cff | mku/ult_kera_slash.png (12프레임) |
| `ult_singularity` | 특이점 실험 (core) | 10×10 | center | #ff3a4a | mku/ult_singularity.png (4프레임) |
| `ult_sing_collapse` | 특이점 실험 (collapse) | 30×30 | center | #ff3a4a | mku/ult_sing_collapse.png (1프레임) |
| `ult_sing_flash` | 특이점 실험 (collapseFlash) | 20×20 | center | #ff3a4a | mku/ult_sing_flash.png (1프레임) |
| `ult_sing_rift` | 특이점 실험 (collapseRift) | 20×20 | center | #ff3a4a | mku/ult_sing_rift.png (1프레임) |
| `ult_sing_warning` | 특이점 실험 (warning) | 12×12 | center | #ff3a4a | mku/ult_sing_warning.png (1프레임) |
| `ult_sing_convert` | 특이점 실험 (convert) | 25×25 | center | #ff3a4a | mku/ult_sing_convert.png (4프레임) |
| `ult_sing_overload` | 특이점 실험 (overload) | 30×30 | center | #ff3a4a | mku/ult_sing_overload.png (4프레임) |
| `ult_sing_failure` | 특이점 실험 (failure) | 25×25 | center | #ff3a4a | mku/ult_sing_failure.png (4프레임) |
| `ult_paradox_start` | 특이점 실험 (observeStart) | 25×25 | center | #ff3a4a | mku/ult_paradox_start.png (4프레임) |
| `ult_paradox_record` | 특이점 실험 (record) | 20×20 | center | #ff3a4a | mku/ult_paradox_record.png (5프레임) |
| `ult_paradox_mark` | 특이점 실험 (mark) | 12×12 | center | #ff3a4a | mku/ult_paradox_mark.png (4프레임) |
| `ult_paradox_pull` | 특이점 실험 (pull) | 30×30 | center | #ff3a4a | mku/ult_paradox_pull.png (4프레임) |
| `ult_paradox_replay1` | 특이점 실험 (replay1) | 15×15 | center | #ff3a4a | mku/ult_paradox_replay1.png (3프레임) |
| `ult_paradox_replay2` | 특이점 실험 (replay2) | 17×17 | center | #ff3a4a | mku/ult_paradox_replay2.png (3프레임) |
| `ult_paradox_replay3` | 특이점 실험 (replay3) | 19×19 | center | #ff3a4a | mku/ult_paradox_replay3.png (4프레임) |
| `ult_paradox_crumble` | 특이점 실험 (crumble) | 22×22 | center | #ff3a4a | mku/ult_paradox_crumble.png (4프레임) |
| `ult_paradox_send` | 특이점 실험 (send) | 17×17 | center | #ff3a4a | mku/ult_paradox_send.png (3프레임) |
| `ult_paradox_end` | 특이점 실험 (observeEnd) | 30×30 | center | #ff3a4a | mku/ult_paradox_end.png (4프레임) |
| `ult_rage_aura` | 광전사의 진노 (aura) | 48×48 | center | #e07a2a | mku/ult_rage_aura.png (12프레임) |
| `ult_judgment_medusaA` | 심판의 강림 (medusaA) | 64×64 | center | #c8a050 | mku/ult_judgment_medusaA.png (6프레임) |
| `ult_judgment_impactA` | 심판의 강림 (impactA) | 64×64 | center | #e8d24a | mku/ult_judgment_impactA.png (6프레임) |
| `ult_judgment_buffA` | 심판의 강림 (buffA) | 32×32 | center | #e8402a | mku/ult_judgment_buffA.png (6프레임) |
| `ult_judgment_sword` | 심판의 강림 (sword) | 64×64 | center | #e8d24a | mku/ult_judgment_sword.png (6프레임) |
| `ult_judgment_impact` | 심판의 강림 (impact) | 64×64 | center | #e8d24a | mku/ult_judgment_impact.png (6프레임) |
| `ult_judgment_shield` | 심판의 강림 (shield) | 32×32 | center | #e8d24a | mku/ult_judgment_shield.png (6프레임) |
| `fx_awk_union_converge` | 원소 대합주 (converge) | 80×80 | center | #ffffff | mku/fx_awk_union_converge.png (5프레임) |
| `fx_awk_union_burst` | 원소 대합주 (union) | 140×140 | center | #ffffff | mku/fx_awk_union_burst.png (5프레임) |
| `fx_mage_meteor` | 원소 대합주 (fire) | 80×80 | center | #ff6a2a | mku/fx_mage_meteor.png (31프레임) |
| `fx_mage_icicle` | 원소 대합주 (ice) | 44×44 | center | #5ad0f0 | mku/fx_mage_icicle.png (19프레임) |
| `fx_mage_strike` | 원소 대합주 (lightning) | 70×70 | center | #ffd83a | mku/fx_mage_strike.png (20프레임) |
| `fx_hwk_guillotine` | 정화 집행 (guillotine) | 70×70 | center | #b266ff | mku/fx_hwk_guillotine.png (1프레임) |

## lab (9)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `lab_capsule` | 실험체 캡슐 | 22×20 | feet | #9ad8e0 | mku/lab_capsule.png (1프레임) |
| `lab_job_device` | 직업 선택 장치 | 36×16 | feet | #e0c060 | mku/lab_job_device.png (1프레임) |
| `lab_portal` | 시뮬레이션 포털 | 34×22 | feet | #7a5aff | mku/lab_portal.png (1프레임) |
| `lab_overflow_portal` | 오버플로우 포털 | 34×22 | feet | #ff4a6a | mku/lab_overflow_portal.png (1프레임) |
| `lab_codex` | 도감 단말 | 26×18 | feet | #5a9ab0 | mku/lab_codex.png (1프레임) |
| `lab_archive` | 기억조각 보관대 | 22×18 | feet | #b07ae0 | mku/lab_archive.png (1프레임) |
| `lab_gemini` | 미모사 제미니 | 14×22 | feet | #7ae0e0 | mku/lab_gemini.png (1프레임) |
| `lab_window` | 관측창 | 100×14 | feet | #06090c | mku/lab_window.png (1프레임) |
| `lab_room` | 미모사 제미니의 실험장 | 432×228 | feet | #16242a | mku/lab_room.png (1프레임) |

## item (81)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `item_slime_stew` | 슬라임 스튜 | 8×8 | center | #8fd16a | mku/item_slime_stew.png (1프레임) |
| `item_magicasol` | 마기카솔 | 8×8 | center | #5ac8e0 | mku/item_magicasol.png (1프레임) |
| `item_nameless_sword` | 이름 없는 검 | 8×8 | center | #d0d8e8 | mku/item_nameless_sword.png (1프레임) |
| `item_nameless_helm` | 이름 없는 투구 | 8×8 | center | #9aa4b0 | mku/item_nameless_helm.png (1프레임) |
| `item_broken_hilt` | 망가진 손잡이 | 8×8 | center | #8a7a5a | mku/item_broken_hilt.png (1프레임) |
| `item_elegant_magi` | 엘러건트 마기 | 8×8 | center | #4a8cff | mku/item_elegant_magi.png (1프레임) |
| `item_antimatter_sample` | 실험용 반물질 | 8×8 | center | #a05ad9 | mku/item_antimatter_sample.png (1프레임) |
| `item_combat_theory` | 마력 전투 응용법 | 8×8 | center | #5a8ad9 | mku/item_combat_theory.png (1프레임) |
| `item_oak_heart` | 참나무의 심장 | 8×8 | center | #6a9a3a | mku/item_oak_heart.png (1프레임) |
| `item_hanwoo_steak` | 한우촌의 생등심 | 8×8 | center | #c85a5a | mku/item_hanwoo_steak.png (1프레임) |
| `item_lee_seal` | 이씨 가문의 증표 | 8×8 | center | #ffd23f | mku/item_lee_seal.png (1프레임) |
| `item_magowiki_codex` | 마고위키 필사본 | 8×8 | center | #e0c060 | mku/item_magowiki_codex.png (1프레임) |
| `item_gisup_stone` | 기숲 비석의 조각 | 8×8 | center | #7a8a9a | mku/item_gisup_stone.png (1프레임) |
| `item_afro_belt` | 아프로 씨의 벨트 | 8×8 | center | #a45cff | mku/item_afro_belt.png (1프레임) |
| `item_regulus_shard` | 레굴루스의 의식조각 | 8×8 | center | #8a6aff | mku/item_regulus_shard.png (1프레임) |
| `item_caesar_crown` | 카이사르의 왕관 | 8×8 | center | #ffd23f | mku/item_caesar_crown.png (1프레임) |
| `item_acrux_cross` | 아크룩스의 십자가 | 8×8 | center | #e0e0ff | mku/item_acrux_cross.png (1프레임) |
| `item_orion_belt` | 오리온의 허리띠 | 8×8 | center | #5ad9ff | mku/item_orion_belt.png (1프레임) |
| `item_divine_sword` | 신검 영디·마기 | 8×8 | center | #ff3b3b | mku/item_divine_sword.png (1프레임) |
| `item_extra_arms` | 추가 무장 | 8×8 | center | #5a8ad9 | mku/item_extra_arms.png (1프레임) |
| `item_magnet_resonator` | 자기 공명 장치 | 8×8 | center | #5a8ad9 | mku/item_magnet_resonator.png (1프레임) |
| `item_snell_law` | 스넬의 법칙 | 8×8 | center | #5a8ad9 | mku/item_snell_law.png (1프레임) |
| `item_lk99` | LK-99 | 8×8 | center | #ffd23f | mku/item_lk99.png (1프레임) |
| `item_chantforet_spirit` | 샹트포레의 기운 | 8×8 | center | #5ad94a | mku/item_chantforet_spirit.png (1프레임) |
| `item_tourbillon` | 투르비용 | 8×8 | center | #5ad9d0 | mku/item_tourbillon.png (1프레임) |
| `item_crepuscule` | 크레퓌스퀼 | 8×8 | center | #c06a3a | mku/item_crepuscule.png (1프레임) |
| `item_ichor` | 신성한 이코르 | 8×8 | center | #d9a53a | mku/item_ichor.png (1프레임) |
| `item_chain_ring` | 쇠사슬 반지 | 8×8 | center | #9aa4c0 | mku/item_chain_ring.png (1프레임) |
| `item_old_magi_engine` | 구형 마기기관 | 8×8 | center | #5a6ad9 | mku/item_old_magi_engine.png (1프레임) |
| `item_sirius_armor` | 시리우스의 갑주 | 8×8 | center | #3a6ad9 | mku/item_sirius_armor.png (1프레임) |
| `item_hermes_herald` | 헤르메스의 전령 | 8×8 | center | #e8e0d0 | mku/item_hermes_herald.png (1프레임) |
| `item_dawn_flame` | 새벽불길 | 8×8 | center | #ff8a1e | mku/item_dawn_flame.png (1프레임) |
| `item_blood_rider` | 선혈기수 | 8×8 | center | #b01e2a | mku/item_blood_rider.png (1프레임) |
| `item_phantom_feather` | 환상의 깃털 | 8×8 | center | #f0f0ff | mku/item_phantom_feather.png (1프레임) |
| `item_master_g_statue` | 마스터 G 조각상 | 8×8 | center | #c8a050 | mku/item_master_g_statue.png (1프레임) |
| `item_sarvis_shield` | 사르비스의 방패 | 8×8 | center | #8a6a3a | mku/item_sarvis_shield.png (1프레임) |
| `item_magi_stone` | 마력이 담긴 돌 | 8×8 | center | #8a5ad9 | mku/item_magi_stone.png (1프레임) |
| `item_gray_dumbbell` | 회색 아령 | 8×8 | center | #8a8a96 | mku/item_gray_dumbbell.png (1프레임) |
| `item_makeshift_battery` | 급조된 배터리 | 8×8 | center | #c8a060 | mku/item_makeshift_battery.png (1프레임) |
| `item_golden_ember_fruit` | 금빛 불씨나무 열매 | 8×8 | center | #ffb04a | mku/item_golden_ember_fruit.png (1프레임) |
| `item_volcano_furnace_ember` | 화산 용광로의 잔불 | 8×8 | center | #ff5a2a | mku/item_volcano_furnace_ember.png (1프레임) |
| `item_great_wall_icicle` | 그레이트 월 고드름 | 8×8 | center | #9ae6ff | mku/item_great_wall_icicle.png (1프레임) |
| `item_cold_of_cold` | 냉기의 냉기 | 8×8 | center | #5ad0f0 | mku/item_cold_of_cold.png (1프레임) |
| `item_astrape` | 아스트라페 | 8×8 | center | #ffd83a | mku/item_astrape.png (1프레임) |
| `item_element_compass` | 원소 나침반 | 8×8 | center | #c89a5a | mku/item_element_compass.png (1프레임) |
| `item_hollow_magi_pipe` | 속 빈 마기관 | 8×8 | center | #9a7ad9 | mku/item_hollow_magi_pipe.png (1프레임) |
| `item_resonant_bell` | 공명하는 종 | 8×8 | center | #c89a5a | mku/item_resonant_bell.png (1프레임) |
| `item_compressed_magi_crystal` | 압축된 마기 결정 | 8×8 | center | #b266ff | mku/item_compressed_magi_crystal.png (1프레임) |
| `item_broken_pillar_shard` | 끊어진 기둥 파편 | 8×8 | center | #8a7aa0 | mku/item_broken_pillar_shard.png (1프레임) |
| `item_shattered_coordinate_slab` | 깨진 좌표 석판 | 8×8 | center | #7a6a9a | mku/item_shattered_coordinate_slab.png (1프레임) |
| `item_ancient_weapon_energy_source` | 고대병기의 에너지원 | 8×8 | center | #6a6a78 | mku/item_ancient_weapon_energy_source.png (1프레임) |
| `item_dube_eye` | 두베의 눈 | 8×8 | center | #b266ff | mku/item_dube_eye.png (1프레임) |
| `item_hela_cell` | 헬라 세포 | 8×8 | center | #5a8ad9 | mku/item_hela_cell.png (1프레임) |
| `item_forbidden_virus` | 금지된 바이러스 | 8×8 | center | #5a8ad9 | mku/item_forbidden_virus.png (1프레임) |
| `item_forbidden_gift` | 열어선 안되는 선물 | 8×8 | center | #ffd23f | mku/item_forbidden_gift.png (1프레임) |
| `item_war_diary` | 과기전쟁의 일기 | 8×8 | center | #ffd23f | mku/item_war_diary.png (1프레임) |
| `item_steel_castle_figure` | 강철의 성 피규어 | 8×8 | center | #5a8ad9 | mku/item_steel_castle_figure.png (1프레임) |
| `item_atros_codex` | 아트로스 비석 필사본 | 8×8 | center | #d8c090 | mku/item_atros_codex.png (1프레임) |
| `item_kepler_sphere` | 케플러의 혼천의 | 8×8 | center | #9fd4ff | mku/item_kepler_sphere.png (1프레임) |
| `item_warrior_memory` | 어느 전사의 기억 | 8×8 | center | #c8ccd8 | mku/item_warrior_memory.png (1프레임) |
| `item_wonhon_lump` | 원혼 덩어리 | 8×8 | center | #7a1f3a | mku/item_wonhon_lump.png (1프레임) |
| `item_death_whistle` | 바바리안 데스 휘슬 | 8×8 | center | #c86a3a | mku/item_death_whistle.png (1프레임) |
| `item_royal_seal` | 특무 인장 | 8×8 | center | #6a4ad9 | mku/item_royal_seal.png (1프레임) |
| `item_orion_shield` | 오리온의 방패 | 8×8 | center | #d9c25a | mku/item_orion_shield.png (1프레임) |
| `item_hectar_ram` | 헥타르 RAM | 8×8 | center | #3a9aff | mku/item_hectar_ram.png (1프레임) |
| `item_debuff_mim_sticky_jelly` | 끈적한 실험 젤리 | 8×8 | center | #6fe0ff | mku/item_debuff_mim_sticky_jelly.png (1프레임) |
| `item_debuff_mim_draft_patch` | 초안 패치 노트 | 8×8 | center | #9fe8ff | mku/item_debuff_mim_draft_patch.png (1프레임) |
| `item_debuff_mim_swollen_battery` | 부푼 배터리 | 8×8 | center | #7fd6e8 | mku/item_debuff_mim_swollen_battery.png (1프레임) |
| `item_debuff_mim_toy_cuffs` | 장난감 수갑 | 8×8 | center | #b8f0ff | mku/item_debuff_mim_toy_cuffs.png (1프레임) |
| `item_debuff_mim_decaf_coffee` | 디카페인 커피 | 8×8 | center | #c9e4ea | mku/item_debuff_mim_decaf_coffee.png (1프레임) |
| `item_debuff_mim_observe_sticker` | 관측 스티커 | 8×8 | center | #5ac8f0 | mku/item_debuff_mim_observe_sticker.png (1프레임) |
| `item_debuff_mim_broken_calc` | 고장 난 계산기 | 8×8 | center | #8ad0e0 | mku/item_debuff_mim_broken_calc.png (1프레임) |
| `item_debuff_mim_empty_wallet` | 텅 빈 지갑 | 8×8 | center | #a0d8e6 | mku/item_debuff_mim_empty_wallet.png (1프레임) |
| `item_debuff_acro_crimson_brand` | 붉은 각인 | 8×8 | center | #ff3a4a | mku/item_debuff_acro_crimson_brand.png (1프레임) |
| `item_debuff_acro_severed_thread` | 끊어진 실 | 8×8 | center | #e0283a | mku/item_debuff_acro_severed_thread.png (1프레임) |
| `item_debuff_acro_cracked_hourglass` | 금 간 모래시계 | 8×8 | center | #ff5a5a | mku/item_debuff_acro_cracked_hourglass.png (1프레임) |
| `item_debuff_acro_rusted_key` | 녹슨 열쇠 | 8×8 | center | #c84850 | mku/item_debuff_acro_rusted_key.png (1프레임) |
| `item_debuff_acro_ash_ribbon` | 잿빛 리본 | 8×8 | center | #b0a0a4 | mku/item_debuff_acro_ash_ribbon.png (1프레임) |
| `item_debuff_acro_wet_letter` | 젖은 편지 | 8×8 | center | #e86a74 | mku/item_debuff_acro_wet_letter.png (1프레임) |
| `item_debuff_acro_crimson_eye` | 붉은 눈 | 8×8 | center | #ff1a30 | mku/item_debuff_acro_crimson_eye.png (1프레임) |
| `item_debuff_acro_broken_mirror` | 깨진 거울 | 8×8 | center | #ff7a86 | mku/item_debuff_acro_broken_mirror.png (1프레임) |

## icon (128)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `icon_skill_magiTurret` | 마기 자동포탑 | 16×16 | center | #4fb3d9 | mku/icon_skill_magiTurret.png (1프레임) |
| `icon_skill_magiMine` | 마기 지뢰 | 16×16 | center | #d9a03b | mku/icon_skill_magiMine.png (1프레임) |
| `icon_skill_antimatterCannon` | 반물질포 | 16×16 | center | #a05ad9 | mku/icon_skill_antimatterCannon.png (1프레임) |
| `icon_skill_magiField` | 마기역장 | 16×16 | center | #8aa4c8 | mku/icon_skill_magiField.png (1프레임) |
| `icon_skill_railgun` | 레일건 | 16×16 | center | #3ba7d9 | mku/icon_skill_railgun.png (1프레임) |
| `icon_skill_combatDrone` | 전투 드론 | 16×16 | center | #5ad9c0 | mku/icon_skill_combatDrone.png (1프레임) |
| `icon_skill_unstableSubject` | 불안정 실험체 | 16×16 | center | #9ad94a | mku/icon_skill_unstableSubject.png (1프레임) |
| `icon_skill_magiCorruption` | 마기 변질 | 16×16 | center | #c83a5a | mku/icon_skill_magiCorruption.png (1프레임) |
| `icon_skill_experimentalWeapon` | 실험 병기 | 16×16 | center | #d9d03b | mku/icon_skill_experimentalWeapon.png (1프레임) |
| `icon_skill_purifyingWings` | 정화의 날개 | 16×16 | center | #d93a3a | mku/icon_skill_purifyingWings.png (1프레임) |
| `icon_skill_mkPrototype` | MK : 프로토타입 | 16×16 | center | #d9783b | mku/icon_skill_mkPrototype.png (1프레임) |
| `icon_skill_reductionist` | 환원주의자 | 16×16 | center | #5ad95a | mku/icon_skill_reductionist.png (1프레임) |
| `icon_skill_masteryWeapon` | 무기 숙련 | 16×16 | center | #c9ae79 | mku/icon_skill_masteryWeapon.png (1프레임) |
| `icon_skill_masteryBody` | 신체 숙련 | 16×16 | center | #c9ae79 | mku/icon_skill_masteryBody.png (1프레임) |
| `icon_skill_masteryFaith` | 신앙 강화 | 16×16 | center | #c9ae79 | mku/icon_skill_masteryFaith.png (1프레임) |
| `icon_skill_frenzySlash` | 광란의 검격 | 16×16 | center | #e07a2a | mku/icon_skill_frenzySlash.png (1프레임) |
| `icon_skill_chainThrow` | 사슬 투척 | 16×16 | center | #e07a2a | mku/icon_skill_chainThrow.png (1프레임) |
| `icon_skill_earthShatter` | 대지 파쇄 | 16×16 | center | #e07a2a | mku/icon_skill_earthShatter.png (1프레임) |
| `icon_skill_whirlwind` | 소용돌이 | 16×16 | center | #e07a2a | mku/icon_skill_whirlwind.png (1프레임) |
| `icon_skill_warCry` | 전장의 함성 | 16×16 | center | #e07a2a | mku/icon_skill_warCry.png (1프레임) |
| `icon_skill_boilingHeart` | 끓어오르는 심장 | 16×16 | center | #e07a2a | mku/icon_skill_boilingHeart.png (1프레임) |
| `icon_skill_holyBulwark` | 성스러운 방벽 | 16×16 | center | #e8d24a | mku/icon_skill_holyBulwark.png (1프레임) |
| `icon_skill_oathOfRetribution` | 응징의 서약 | 16×16 | center | #e8d24a | mku/icon_skill_oathOfRetribution.png (1프레임) |
| `icon_skill_sanctuaryAura` | 성역 오라 | 16×16 | center | #e8d24a | mku/icon_skill_sanctuaryAura.png (1프레임) |
| `icon_skill_smite` | 강타 | 16×16 | center | #e8d24a | mku/icon_skill_smite.png (1프레임) |
| `icon_skill_holySwords` | 성검 | 16×16 | center | #e8d24a | mku/icon_skill_holySwords.png (1프레임) |
| `icon_skill_prayerOfRevival` | 회생의 기도 | 16×16 | center | #e8d24a | mku/icon_skill_prayerOfRevival.png (1프레임) |
| `icon_skill_fireball` | 화염구 | 16×16 | center | #ff6a2a | mku/icon_skill_fireball.png (1프레임) |
| `icon_skill_fireWall` | 화염벽 | 16×16 | center | #ff6a2a | mku/icon_skill_fireWall.png (1프레임) |
| `icon_skill_iceSpear` | 빙창 | 16×16 | center | #5ad0f0 | mku/icon_skill_iceSpear.png (1프레임) |
| `icon_skill_iceOrb` | 얼음 보주 | 16×16 | center | #5ad0f0 | mku/icon_skill_iceOrb.png (1프레임) |
| `icon_skill_chainLightning` | 뇌격 | 16×16 | center | #ffd83a | mku/icon_skill_chainLightning.png (1프레임) |
| `icon_skill_elementWard` | 원소 가호 | 16×16 | center | #ff9a4a | mku/icon_skill_elementWard.png (1프레임) |
| `icon_skill_magiBolt` | 마기탄 | 16×16 | center | #b266ff | mku/icon_skill_magiBolt.png (1프레임) |
| `icon_skill_magiBurst` | 마기 분출 | 16×16 | center | #b266ff | mku/icon_skill_magiBurst.png (1프레임) |
| `icon_skill_magiWave` | 마기 파동 | 16×16 | center | #b266ff | mku/icon_skill_magiWave.png (1프레임) |
| `icon_skill_magiCondenser` | 마기 응축구 | 16×16 | center | #b266ff | mku/icon_skill_magiCondenser.png (1프레임) |
| `icon_skill_magiPillar` | 마기 기둥 | 16×16 | center | #b266ff | mku/icon_skill_magiPillar.png (1프레임) |
| `icon_skill_teleport` | 순간이동 | 16×16 | center | #b266ff | mku/icon_skill_teleport.png (1프레임) |
| `icon_skill_executionWill` | 집행 의지체 | 16×16 | center | #b266ff | mku/icon_skill_executionWill.png (1프레임) |
| `icon_skill_elementCycle` | 원소 순환 | 16×16 | center | #ff6a2a | mku/icon_skill_elementCycle.png (1프레임) |
| `icon_skill_pureUnfolding` | 순수 전개 | 16×16 | center | #b266ff | mku/icon_skill_pureUnfolding.png (1프레임) |
| `icon_ult_firstLaw` | 열역학 제1법칙 | 16×16 | center | #ff9a3c | mku/icon_ult_firstLaw.png (1프레임) |
| `icon_ult_magiOperation` | 기본적 마기 운용 | 16×16 | center | #9a8aff | mku/icon_ult_magiOperation.png (1프레임) |
| `icon_ult_thunderbolt` | 벼락 | 16×16 | center | #4ab0ff | mku/icon_ult_thunderbolt.png (1프레임) |
| `icon_ult_singularity` | 특이점 실험 | 16×16 | center | #ff3a4a | mku/icon_ult_singularity.png (1프레임) |
| `icon_ult_sweep` | 휩쓸기 | 16×16 | center | #c9ae79 | mku/icon_ult_sweep.png (1프레임) |
| `icon_ult_berserkerRage` | 광전사의 진노 | 16×16 | center | #e07a2a | mku/icon_ult_berserkerRage.png (1프레임) |
| `icon_ult_divineJudgment` | 심판의 강림 | 16×16 | center | #e8d24a | mku/icon_ult_divineJudgment.png (1프레임) |
| `icon_ult_elementConcert` | 원소 대합주 | 16×16 | center | #ff6a2a | mku/icon_ult_elementConcert.png (1프레임) |
| `icon_ult_sadExecution` | 정화 집행 | 16×16 | center | #b266ff | mku/icon_ult_sadExecution.png (1프레임) |
| `icon_skill_magiTurretA` | 대형권역사수주포 | 16×16 | center | #4fb3d9 | mku/icon_skill_magiTurretA.png (1프레임) |
| `icon_skill_magiMineA` | 무한연쇄기폭 | 16×16 | center | #d9a03b | mku/icon_skill_magiMineA.png (1프레임) |
| `icon_skill_antimatterCannonA` | 다연장반입자포 | 16×16 | center | #a05ad9 | mku/icon_skill_antimatterCannonA.png (1프레임) |
| `icon_skill_magiFieldA` | 벡터굴절역장 | 16×16 | center | #8aa4c8 | mku/icon_skill_magiFieldA.png (1프레임) |
| `icon_skill_railgunA` | 초전도 레일건 | 16×16 | center | #3ba7d9 | mku/icon_skill_railgunA.png (1프레임) |
| `icon_skill_combatDroneA` | 군집지성 | 16×16 | center | #5ad9c0 | mku/icon_skill_combatDroneA.png (1프레임) |
| `icon_skill_unstableSubjectA` | 증식하는 실패작 | 16×16 | center | #9ad94a | mku/icon_skill_unstableSubjectA.png (1프레임) |
| `icon_skill_magiCorruptionA` | 적색 반역 | 16×16 | center | #c83a5a | mku/icon_skill_magiCorruptionA.png (1프레임) |
| `icon_skill_experimentalWeaponA` | 판도라 장치 | 16×16 | center | #d9d03b | mku/icon_skill_experimentalWeaponA.png (1프레임) |
| `icon_skill_purifyingWingsA` | 첫 사람의 날개 | 16×16 | center | #d93a3a | mku/icon_skill_purifyingWingsA.png (1프레임) |
| `icon_skill_mkPrototypeA` | MK : 오버드라이브 | 16×16 | center | #d9783b | mku/icon_skill_mkPrototypeA.png (1프레임) |
| `icon_skill_reductionistA` | 제1원리 | 16×16 | center | #5ad95a | mku/icon_skill_reductionistA.png (1프레임) |
| `icon_skill_frenzySlashA` | 혈풍연참 | 16×16 | center | #e07a2a | mku/icon_skill_frenzySlashA.png (1프레임) |
| `icon_skill_chainThrowA` | 철쇄폭진 | 16×16 | center | #e07a2a | mku/icon_skill_chainThrowA.png (1프레임) |
| `icon_skill_earthShatterA` | 네메아의 종말 | 16×16 | center | #e07a2a | mku/icon_skill_earthShatterA.png (1프레임) |
| `icon_skill_whirlwindA` | 훨윈드 | 16×16 | center | #e07a2a | mku/icon_skill_whirlwindA.png (1프레임) |
| `icon_skill_warCryA` | 스텐토리안 | 16×16 | center | #e07a2a | mku/icon_skill_warCryA.png (1프레임) |
| `icon_skill_boilingHeartA` | 혈역학적 각성 | 16×16 | center | #e07a2a | mku/icon_skill_boilingHeartA.png (1프레임) |
| `icon_skill_holyBulwarkA` | 날개방벽 | 16×16 | center | #e8d24a | mku/icon_skill_holyBulwarkA.png (1프레임) |
| `icon_skill_oathOfRetributionA` | 업보청산 | 16×16 | center | #e8d24a | mku/icon_skill_oathOfRetributionA.png (1프레임) |
| `icon_skill_sanctuaryAuraA` | 신성한 빛 | 16×16 | center | #e8d24a | mku/icon_skill_sanctuaryAuraA.png (1프레임) |
| `icon_skill_smiteA` | 처형 | 16×16 | center | #e8d24a | mku/icon_skill_smiteA.png (1프레임) |
| `icon_skill_holySwordsA` | 천마 강림 | 16×16 | center | #e8d24a | mku/icon_skill_holySwordsA.png (1프레임) |
| `icon_skill_prayerOfRevivalA` | 관리자의 응답 | 16×16 | center | #e8d24a | mku/icon_skill_prayerOfRevivalA.png (1프레임) |
| `icon_skill_fireballA` | 백열 연쇄 | 16×16 | center | #ff6a2a | mku/icon_skill_fireballA.png (1프레임) |
| `icon_skill_fireWallA` | 불길의 행군 | 16×16 | center | #ff6a2a | mku/icon_skill_fireWallA.png (1프레임) |
| `icon_skill_iceSpearA` | 쇄빙 | 16×16 | center | #5ad0f0 | mku/icon_skill_iceSpearA.png (1프레임) |
| `icon_skill_iceOrbA` | 절대영도 | 16×16 | center | #5ad0f0 | mku/icon_skill_iceOrbA.png (1프레임) |
| `icon_skill_chainLightningA` | 뇌운 | 16×16 | center | #ffd83a | mku/icon_skill_chainLightningA.png (1프레임) |
| `icon_skill_elementWardA` | 삼원소 수호 | 16×16 | center | #ff9a4a | mku/icon_skill_elementWardA.png (1프레임) |
| `icon_skill_magiBoltA` | 탄막 전개 | 16×16 | center | #b266ff | mku/icon_skill_magiBoltA.png (1프레임) |
| `icon_skill_magiBurstA` | 마기의 문 | 16×16 | center | #b266ff | mku/icon_skill_magiBurstA.png (1프레임) |
| `icon_skill_magiWaveA` | 충격 연쇄 | 16×16 | center | #b266ff | mku/icon_skill_magiWaveA.png (1프레임) |
| `icon_skill_magiCondenserA` | 붕괴 응축 | 16×16 | center | #b266ff | mku/icon_skill_magiCondenserA.png (1프레임) |
| `icon_skill_magiPillarA` | 연쇄 분출 | 16×16 | center | #b266ff | mku/icon_skill_magiPillarA.png (1프레임) |
| `icon_skill_teleportA` | 왕복 도약 | 16×16 | center | #b266ff | mku/icon_skill_teleportA.png (1프레임) |
| `icon_skill_executionWillA` | 에너지 이식 | 16×16 | center | #b266ff | mku/icon_skill_executionWillA.png (1프레임) |
| `icon_skill_elementCycleA` | 원소 일주 | 16×16 | center | #ff6a2a | mku/icon_skill_elementCycleA.png (1프레임) |
| `icon_skill_pureUnfoldingA` | 정령 강림 | 16×16 | center | #b266ff | mku/icon_skill_pureUnfoldingA.png (1프레임) |
| `icon_ult_thunderboltA` | 케라우노스 | 16×16 | center | #4ab0ff | mku/icon_ult_thunderboltA.png (1프레임) |
| `icon_ult_singularityA` | 특이점 실험 : 역설 | 16×16 | center | #ff3a4a | mku/icon_ult_singularityA.png (1프레임) |
| `icon_ult_berserkerRageA` | 라스알게티의 기억 | 16×16 | center | #e07a2a | mku/icon_ult_berserkerRageA.png (1프레임) |
| `icon_ult_divineJudgmentA` | 사르비스의 기억 | 16×16 | center | #e8d24a | mku/icon_ult_divineJudgmentA.png (1프레임) |
| `icon_ult_elementConcertA` | 삼원 합일 | 16×16 | center | #ff6a2a | mku/icon_ult_elementConcertA.png (1프레임) |
| `icon_ult_sadExecutionA` | 정화 연쇄 | 16×16 | center | #b266ff | mku/icon_ult_sadExecutionA.png (1프레임) |
| `icon_evo_swarm` | 군체 증식 | 16×16 | center | #ff3a4a | mku/icon_evo_swarm.png (1프레임) |
| `icon_evo_haste` | 신속화 | 16×16 | center | #ff3a4a | mku/icon_evo_haste.png (1프레임) |
| `icon_evo_bulk` | 육체 강화 | 16×16 | center | #ff3a4a | mku/icon_evo_bulk.png (1프레임) |
| `icon_evo_instinct` | 공격 본능 | 16×16 | center | #ff3a4a | mku/icon_evo_instinct.png (1프레임) |
| `icon_evo_harden` | 경질화 | 16×16 | center | #ff3a4a | mku/icon_evo_harden.png (1프레임) |
| `icon_evo_regen` | 재생 변이 | 16×16 | center | #ff3a4a | mku/icon_evo_regen.png (1프레임) |
| `icon_evo_explosive` | 폭발성 조직 | 16×16 | center | #ff3a4a | mku/icon_evo_explosive.png (1프레임) |
| `icon_evo_split` | 분열 증식 | 16×16 | center | #ff3a4a | mku/icon_evo_split.png (1프레임) |
| `icon_evo_predator` | 포식 본능 | 16×16 | center | #ff3a4a | mku/icon_evo_predator.png (1프레임) |
| `icon_evo_magiAccel` | 마기 가속 | 16×16 | center | #ff3a4a | mku/icon_evo_magiAccel.png (1프레임) |
| `icon_evo_immortal` | 불멸 기관 | 16×16 | center | #ff3a4a | mku/icon_evo_immortal.png (1프레임) |
| `icon_evo_overload` | 마기 과부하 | 16×16 | center | #ff3a4a | mku/icon_evo_overload.png (1프레임) |
| `icon_evo_fusion` | 변이 융합 | 16×16 | center | #ff3a4a | mku/icon_evo_fusion.png (1프레임) |
| `icon_evo_hyperRegen` | 초재생 조직 | 16×16 | center | #ff3a4a | mku/icon_evo_hyperRegen.png (1프레임) |
| `icon_evo_adapt` | 극한 적응 | 16×16 | center | #ff3a4a | mku/icon_evo_adapt.png (1프레임) |
| `icon_evo_bossBulk` | 보스 거체화 | 16×16 | center | #ff3a4a | mku/icon_evo_bossBulk.png (1프레임) |
| `icon_evo_bossFury` | 보스 흉포화 | 16×16 | center | #ff3a4a | mku/icon_evo_bossFury.png (1프레임) |
| `icon_evo_bossArmor` | 보스 강철 외피 | 16×16 | center | #ff3a4a | mku/icon_evo_bossArmor.png (1프레임) |
| `icon_evo_bossRegen` | 보스 재생 코어 | 16×16 | center | #ff3a4a | mku/icon_evo_bossRegen.png (1프레임) |
| `icon_evo_bossOverdrive` | 보스 초월 출력 | 16×16 | center | #ff3a4a | mku/icon_evo_bossOverdrive.png (1프레임) |
| `icon_evo_overloadAccum` | 과부하 누적 | 16×16 | center | #ff3a4a | mku/icon_evo_overloadAccum.png (1프레임) |
| `path_rasalgethi` | 라스알게티의 길 | 16×16 | center | #ff8a4a | mku/path_rasalgethi.png (1프레임) |
| `path_sirius` | 시리우스의 길 | 16×16 | center | #9ad8ff | mku/path_sirius.png (1프레임) |
| `path_regulus` | 레굴루스의 길 | 16×16 | center | #ffd65a | mku/path_regulus.png (1프레임) |
| `path_betelgeuse` | 베텔기우스의 길 | 16×16 | center | #ff5a6a | mku/path_betelgeuse.png (1프레임) |
| `path_atria` | 아트리아의 길 | 16×16 | center | #c8a0ff | mku/path_atria.png (1프레임) |
| `hud_imprint_frame` | 개전 각인 칸 틀 | 31×31 | center | #7fd8ff | mku/hud_imprint_frame.png (1프레임) |
| `hud_imprint_frame_gold` | 개전 각인 칸 틀(공명) | 31×31 | center | #ffe27a | mku/hud_imprint_frame_gold.png (1프레임) |
| `icon_gemini` | 미모사 제미니 (icon) | 16×16 | center | #4ab0ff | mku/icon_gemini.png (1프레임) |
| `portrait_gemini` | 미모사 제미니 (portrait) | 48×64 | center | #4ab0ff | mku/portrait_gemini.png (1프레임) |
| `story_gemini_full` | 미모사 제미니 (full) | 277×406 | center | #4ab0ff | mku/story_gemini_full.png (1프레임) |
| `story_acro_full` | 붉은 각인 (full) 외 1곳 | 277×406 | center | #4ab0ff | mku/story_acro_full.png (1프레임) |

## tile (41)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `tile_floor_c1` | 방 바닥 (1장) | 16×16 | center | #1c2430 | mku/tile_floor_c1.png (1프레임) |
| `tile_corridor_c1` | 복도 바닥 (1장) | 16×16 | center | #18202a | mku/tile_corridor_c1.png (1프레임) |
| `tile_wall_c1` | 벽 (1장) | 16×16 | center | #3a4656 | mku/tile_wall_c1.png (1프레임) |
| `tile_floor_c2` | 방 바닥 (2장) | 16×16 | center | #1e2630 | mku/tile_floor_c2.png (1프레임) |
| `tile_corridor_c2` | 복도 바닥 (2장) | 16×16 | center | #182028 | mku/tile_corridor_c2.png (1프레임) |
| `tile_wall_c2` | 벽 (2장) | 16×16 | center | #5a6a7a | mku/tile_wall_c2.png (1프레임) |
| `tile_floor_c3` | 방 바닥 (3장) | 16×16 | center | #1a0c0e | mku/tile_floor_c3.png (1프레임) |
| `tile_corridor_c3` | 복도 바닥 (3장) | 16×16 | center | #120708 | mku/tile_corridor_c3.png (1프레임) |
| `tile_wall_c3` | 벽 (3장) | 16×16 | center | #5a1a1e | mku/tile_wall_c3.png (1프레임) |
| `tile_door_c1` | 잠긴 문 (1장) | 16×16 | center | #c8643a | mku/tile_door_c1.png (1프레임) |
| `tile_door_c1_v` | 잠긴 문 (1장 세로) | 16×16 | center | #c8643a | mku/tile_door_c1_v.png (1프레임) |
| `tile_door_c2` | 잠긴 문 (2장) | 16×16 | center | #c8643a | mku/tile_door_c2.png (1프레임) |
| `tile_door_c2_v` | 잠긴 문 (2장 세로) | 16×16 | center | #c8643a | mku/tile_door_c2_v.png (1프레임) |
| `tile_door_c3` | 잠긴 문 (3장) | 16×16 | center | #c8643a | mku/tile_door_c3.png (1프레임) |
| `tile_door_c3_v` | 잠긴 문 (3장 세로) | 16×16 | center | #c8643a | mku/tile_door_c3_v.png (1프레임) |
| `bg_backdrop_c1` | 방 바깥 풍경 (1-1~) | 16×16 | center | #080707 | mku/bg_backdrop_c1.png (1프레임) |
| `bg_landmark_c1` | 방 바깥 풍경 (1-1~ 지형지물) | 16×16 | center | #080707 | mku/bg_landmark_c1.png (1프레임) |
| `bg_backdrop_c1_deep` | 방 바깥 풍경 (1-3~) | 16×16 | center | #080607 | mku/bg_backdrop_c1_deep.png (1프레임) |
| `bg_landmark_c1_deep` | 방 바깥 풍경 (1-3~ 지형지물) | 16×16 | center | #080607 | mku/bg_landmark_c1_deep.png (1프레임) |
| `bg_backdrop_c2` | 방 바깥 풍경 (2-1~) | 16×16 | center | #05080b | mku/bg_backdrop_c2.png (1프레임) |
| `bg_landmark_c2` | 방 바깥 풍경 (2-1~ 지형지물) | 16×16 | center | #05080b | mku/bg_landmark_c2.png (1프레임) |
| `bg_backdrop_c2_deep` | 방 바깥 풍경 (2-3~) | 16×16 | center | #05070b | mku/bg_backdrop_c2_deep.png (1프레임) |
| `bg_landmark_c2_deep` | 방 바깥 풍경 (2-3~ 지형지물) | 16×16 | center | #05070b | mku/bg_landmark_c2_deep.png (1프레임) |
| `bg_backdrop_c3` | 방 바깥 풍경 (3-1~) | 16×16 | center | #070405 | mku/bg_backdrop_c3.png (1프레임) |
| `bg_landmark_c3` | 방 바깥 풍경 (3-1~ 지형지물) | 16×16 | center | #070405 | mku/bg_landmark_c3.png (1프레임) |
| `bg_backdrop_c3_deep` | 방 바깥 풍경 (3-3~) | 16×16 | center | #070304 | mku/bg_backdrop_c3_deep.png (1프레임) |
| `bg_landmark_c3_deep` | 방 바깥 풍경 (3-3~ 지형지물) | 16×16 | center | #070304 | mku/bg_landmark_c3_deep.png (1프레임) |
| `tile_floor_c1_v0` | 방 바닥 (1장 변형) | 16×16 | center | #1c2430 | mku/tile_floor_c1_v0.png (1프레임) |
| `tile_floor_c1_v1` | 방 바닥 (1장 변형) | 16×16 | center | #1c2430 | mku/tile_floor_c1_v1.png (1프레임) |
| `tile_floor_c1_v2` | 방 바닥 (1장 변형) | 16×16 | center | #1c2430 | mku/tile_floor_c1_v2.png (1프레임) |
| `tile_floor_c1_v3` | 방 바닥 (1장 변형) | 16×16 | center | #1c2430 | mku/tile_floor_c1_v3.png (1프레임) |
| `tile_floor_c1_v4` | 방 바닥 (1장 변형) | 16×16 | center | #1c2430 | mku/tile_floor_c1_v4.png (1프레임) |
| `tile_floor_c1_v5` | 방 바닥 (1장 변형) | 16×16 | center | #1c2430 | mku/tile_floor_c1_v5.png (1프레임) |
| `tile_floor_c2_v0` | 방 바닥 (2장 변형) | 16×16 | center | #1e2630 | mku/tile_floor_c2_v0.png (1프레임) |
| `tile_floor_c2_v1` | 방 바닥 (2장 변형) | 16×16 | center | #1e2630 | mku/tile_floor_c2_v1.png (1프레임) |
| `tile_floor_c2_v2` | 방 바닥 (2장 변형) | 16×16 | center | #1e2630 | mku/tile_floor_c2_v2.png (1프레임) |
| `tile_floor_c2_v3` | 방 바닥 (2장 변형) | 16×16 | center | #1e2630 | mku/tile_floor_c2_v3.png (1프레임) |
| `tile_floor_c3_v0` | 방 바닥 (3장 변형) | 16×16 | center | #1a0c0e | mku/tile_floor_c3_v0.png (1프레임) |
| `tile_floor_c3_v1` | 방 바닥 (3장 변형) | 16×16 | center | #1a0c0e | mku/tile_floor_c3_v1.png (1프레임) |
| `tile_floor_c3_v2` | 방 바닥 (3장 변형) | 16×16 | center | #1a0c0e | mku/tile_floor_c3_v2.png (1프레임) |
| `acro_red_floor` | 아크로 미모사 (redSpace) | 16×16 | center | #090003 | mku/acro_red_floor.png (1프레임) |

## fx (158)

| 키 | 이름 | 권장 크기 | 기준점 | 지금 색 | 그림 |
| --- | --- | --- | --- | --- | --- |
| `fx_fusion_slash` | 융합악귀 (sectorHit) | 40×40 | center | #8c3ad9 | mku/fx_fusion_slash.png (1프레임) |
| `fx_fusion_burst` | 융합악귀 (blastHit) | 30×30 | center | #8c3ad9 | mku/fx_fusion_burst.png (1프레임) |
| `fx_fusion_eruption` | 융합악귀 (eruption.blastHit) | 40×40 | center | #8c3ad9 | mku/fx_fusion_eruption.png (1프레임) |
| `fx_fusion_charge` | 융합악귀 (blastWarn) | 30×30 | center | #8c3ad9 | mku/fx_fusion_charge.png (1프레임) |
| `fx_fusion_spirit_bolt` | 융합악귀 (bullet) | 10×10 | center | #8c3ad9 | mku/fx_fusion_spirit_bolt.png (4프레임) |
| `fx_fusion_dash` | 융합악귀 (dashTrail) | 30×30 | center | #8c3ad9 | mku/fx_fusion_dash.png (1프레임) |
| `fx_fusion_smoke` | 융합악귀 (zone) | 20×20 | center | #8c3ad9 | mku/fx_fusion_smoke.png (1프레임) |
| `fx_fusion_summon` | 융합악귀 (summon) | 20×20 | center | #8c3ad9 | mku/fx_fusion_summon.png (1프레임) |
| `fx_fusion_bolt` | 융합악귀 (spiritDash.bullet) | 8×8 | center | #8c3ad9 | mku/fx_fusion_bolt.png (1프레임) |
| `fx_fusion_triple_claw` | 융합악귀 (claw.strike) | 40×40 | center | #8c3ad9 | mku/fx_fusion_triple_claw.png (4프레임) |
| `fx_fusion_core_burst` | 융합악귀 (spiritBlast.release) | 40×40 | center | #8c3ad9 | mku/fx_fusion_core_burst.png (4프레임) |
| `fx_fusion_orb` | 융합악귀 (spiritBlast.orb) | 20×20 | center | #8c3ad9 | mku/fx_fusion_orb.png (1프레임) |
| `fx_fusion_explode` | 융합악귀 (death) | 45×45 | center | #8c3ad9 | mku/fx_fusion_explode.png (1프레임) |
| `fx_fusion_vortex` | 융합악귀 (layer) | 45×45 | center | #8c3ad9 | mku/fx_fusion_vortex.png (1프레임) |
| `fx_electric_warning` | 전기환띠 (blastWarn) | 15×15 | center | #3a7aff | mku/fx_electric_warning.png (1프레임) |
| `fx_electric_branch_bolt` | 전기환띠 (blastHit) | 25×25 | center | #3a7aff | mku/fx_electric_branch_bolt.png (4프레임) |
| `fx_electric_strike2` | 전기환띠 (prison.blastHit) | 25×25 | center | #3a7aff | mku/fx_electric_strike2.png (1프레임) |
| `fx_electric_laser` | 전기환띠 (beam) | 60×60 | center | #3a7aff | mku/fx_electric_laser.png (1프레임) |
| `fx_electric_line` | 전기환띠 (crossCut.beam) | 60×60 | center | #3a7aff | mku/fx_electric_line.png (1프레임) |
| `fx_electric_orb` | 전기환띠 (bullet) | 6×6 | center | #3a7aff | mku/fx_electric_orb.png (1프레임) |
| `fx_electric_dash` | 전기환띠 (dashTrail) | 30×30 | center | #3a7aff | mku/fx_electric_dash.png (1프레임) |
| `fx_electric_cage` | 전기환띠 (cage) | 50×50 | center | #3a7aff | mku/fx_electric_cage.png (1프레임) |
| `fx_electric_strike` | 전기환띠 (chaseField.blastHit) | 25×25 | center | #3a7aff | mku/fx_electric_strike.png (1프레임) |
| `fx_electric_ring_collapse` | 전기환띠 (shockRipple.ring) | 45×45 | center | #3a7aff | mku/fx_electric_ring_collapse.png (4프레임) |
| `fx_electric_grid` | 전기환띠 (edgeLock.grid) | 70×70 | center | #3a7aff | mku/fx_electric_grid.png (4프레임) |
| `fx_electric_wave` | 전기환띠 (blueDash.wave) | 55×55 | center | #3a7aff | mku/fx_electric_wave.png (4프레임) |
| `fx_electric_radial` | 전기환띠 (shockRipple.cast) | 35×35 | center | #3a7aff | mku/fx_electric_radial.png (1프레임) |
| `fx_electric_cross` | 전기환띠 (crossCut.cast) | 45×45 | center | #3a7aff | mku/fx_electric_cross.png (1프레임) |
| `fx_electric_impact` | 전기환띠 (blueDash.blastHit) | 40×40 | center | #3a7aff | mku/fx_electric_impact.png (1프레임) |
| `fx_electric_ring` | 전기환띠 (layer) | 45×45 | center | #3a7aff | mku/fx_electric_ring.png (1프레임) |
| `fx_electric_aura` | 전기환띠 (layer) | 45×45 | center | #3a7aff | mku/fx_electric_aura.png (1프레임) |
| `fx_chief_muzzle` | 헥타르 수석 연구원 (muzzle) | 20×20 | center | #3a7aff | mku/fx_chief_muzzle.png (4프레임) |
| `fx_chief_am_burst` | 헥타르 수석 연구원 (antimatter.blastHit) | 30×30 | center | #3a7aff | mku/fx_chief_am_burst.png (4프레임) |
| `fx_bit_canister` | 헥타르 수석 연구원 (canister) | 6×6 | center | #3a7aff | mku/fx_bit_canister.png (4프레임) |
| `fx_chief_am_chain` | 헥타르 수석 연구원 (chain) | 70×70 | center | #3a7aff | mku/fx_chief_am_chain.png (4프레임) |
| `fx_bit_mine` | 헥타르 수석 연구원 (mine) | 7×7 | center | #3a7aff | mku/fx_bit_mine.png (4프레임) |
| `fx_chief_vector_cage` | 헥타르 수석 연구원 (cage) | 70×70 | center | #3a7aff | mku/fx_chief_vector_cage.png (4프레임) |
| `fx_chief_burst` | 헥타르 수석 연구원 (blastHit) 외 1곳 | 30×30 | center | #3a7aff | mku/fx_chief_burst.png (1프레임) |
| `fx_chief_ring` | 헥타르 수석 연구원 (blastWarn) 외 2곳 | 35×35 | center | #3a7aff | mku/fx_chief_ring.png (1프레임) |
| `fx_bit_scout` | 헥타르 수석 연구원 (drone) | 7×7 | center | #3a7aff | mku/fx_bit_scout.png (4프레임) |
| `fx_bit_gear` | 마기골렘 (debris) 외 1곳 | 6×6 | center | #a03ae0 | mku/fx_bit_gear.png (4프레임) |
| `fx_bit_crystal` | 마기골렘 (debris2) 외 1곳 | 6×6 | center | #a03ae0 | mku/fx_bit_crystal.png (4프레임) |
| `fx_golem_core_shock` | 마기골렘 (breakerDash.coreShock) | 50×50 | center | #a03ae0 | mku/fx_golem_core_shock.png (4프레임) |
| `fx_golem_strata` | 마기골렘 (crustCrack.strata) | 60×60 | center | #a03ae0 | mku/fx_golem_strata.png (4프레임) |
| `fx_golem_crystal_crack` | 마기골렘 (crustCrack.blastHit) | 30×30 | center | #a03ae0 | mku/fx_golem_crystal_crack.png (4프레임) |
| `fx_golem_eight_lock` | 마기골렘 (collapseZone.lock) | 70×70 | center | #a03ae0 | mku/fx_golem_eight_lock.png (4프레임) |
| `fx_golem_warn` | 마기골렘 (blastWarn) | 25×25 | center | #a03ae0 | mku/fx_golem_warn.png (1프레임) |
| `fx_golem_artillery` | 마기골렘 (blastHit) | 30×30 | center | #a03ae0 | mku/fx_golem_artillery.png (1프레임) |
| `fx_golem_shock` | 마기골렘 (ringStart) | 45×45 | center | #a03ae0 | mku/fx_golem_shock.png (1프레임) |
| `fx_golem_laser_side` | 마기골렘 (ruinBeam.beamSide) | 60×60 | center | #a03ae0 | mku/fx_golem_laser_side.png (1프레임) |
| `fx_golem_crack` | 마기골렘 (crustCrack.beam) | 60×60 | center | #a03ae0 | mku/fx_golem_crack.png (1프레임) |
| `fx_golem_summon` | 마기골렘 (ruinLegion.cast) | 35×35 | center | #a03ae0 | mku/fx_golem_summon.png (1프레임) |
| `fx_golem_minion` | 마기골렘 (summon) | 15×15 | center | #a03ae0 | mku/fx_golem_minion.png (1프레임) |
| `fx_golem_trail` | 마기골렘 (dashTrail) | 25×25 | center | #a03ae0 | mku/fx_golem_trail.png (1프레임) |
| `fx_golem_core` | 마기골렘 (core) | 18×18 | center | #a03ae0 | mku/fx_golem_core.png (1프레임) |
| `fx_golem_eight` | 마기골렘 (collapseZone.cast) | 50×50 | center | #a03ae0 | mku/fx_golem_eight.png (1프레임) |
| `fx_golem_eruption` | 마기골렘 (collapseZone.blastHit) | 30×30 | center | #a03ae0 | mku/fx_golem_eruption.png (1프레임) |
| `fx_golem_fault_v` | 마기골렘 (bandV) | 45×45 | center | #a03ae0 | mku/fx_golem_fault_v.png (1프레임) |
| `fx_golem_fault_h` | 마기골렘 (bandH) | 45×45 | center | #a03ae0 | mku/fx_golem_fault_h.png (1프레임) |
| `fx_golem_fault_hit` | 마기골렘 (doomFault.blastHit) | 25×25 | center | #a03ae0 | mku/fx_golem_fault_hit.png (1프레임) |
| `fx_golem_rage_aura` | 마기골렘 (layer) | 45×45 | center | #a03ae0 | mku/fx_golem_rage_aura.png (1프레임) |
| `fx_golem_rage_core` | 마기골렘 (layer) | 20×20 | center | #a03ae0 | mku/fx_golem_rage_core.png (1프레임) |
| `fx_eclipse_light_rain` | 식광 (sunspotFall.blastHit) | 40×40 | center | #ff3a4a | mku/fx_eclipse_light_rain.png (4프레임) |
| `fx_eclipse_blade_bloom` | 식광 (orbitCut.release) 외 1곳 | 40×40 | center | #ff3a4a | mku/fx_eclipse_blade_bloom.png (4프레임) |
| `fx_eclipse_core_collapse` | 식광 (gravityCollapse.collapse) | 45×45 | center | #ff3a4a | mku/fx_eclipse_core_collapse.png (4프레임) |
| `fx_eclipse_erosion_ring` | 식광 (wideErosion.safeHit) | 80×80 | center | #ff3a4a | mku/fx_eclipse_erosion_ring.png (4프레임) |
| `fx_eclipse_warning` | 식광 (blastWarn) | 30×30 | center | #ff3a4a | mku/fx_eclipse_warning.png (3프레임) |
| `fx_eclipse_impact` | 식광 (blastHit) | 35×35 | center | #ff3a4a | mku/fx_eclipse_impact.png (2프레임) |
| `fx_eclipse_blade` | 식광 (bullet) | 7×7 | center | #ff3a4a | mku/fx_eclipse_blade.png (4프레임) |
| `fx_eclipse_charge` | 식광 (orbitCut.cast) | 20×20 | center | #ff3a4a | mku/fx_eclipse_charge.png (1프레임) |
| `fx_eclipse_track` | 식광 (followTrack) | 30×30 | center | #ff3a4a | mku/fx_eclipse_track.png (4프레임) |
| `fx_eclipse_lock` | 식광 (followLock) | 30×30 | center | #ff3a4a | mku/fx_eclipse_lock.png (1프레임) |
| `fx_eclipse_shadow` | 식광 (followHit) | 35×35 | center | #ff3a4a | mku/fx_eclipse_shadow.png (4프레임) |
| `fx_eclipse_safe` | 식광 (safe) | 40×40 | center | #ff3a4a | mku/fx_eclipse_safe.png (1프레임) |
| `fx_eclipse_field` | 식광 (safeHit) | 55×55 | center | #ff3a4a | mku/fx_eclipse_field.png (4프레임) |
| `fx_eclipse_total_hit` | 식광 (totalEclipse.safeHit) | 60×60 | center | #ff3a4a | mku/fx_eclipse_total_hit.png (2프레임) |
| `fx_eclipse_total_warn` | 식광 (totalEclipse.cast) | 60×60 | center | #ff3a4a | mku/fx_eclipse_total_warn.png (1프레임) |
| `fx_eclipse_gravity` | 식광 (gravityCollapse.blastWarn) | 55×55 | center | #ff3a4a | mku/fx_eclipse_gravity.png (3프레임) |
| `fx_eclipse_residue` | 식광 (zone) | 30×30 | center | #ff3a4a | mku/fx_eclipse_residue.png (1프레임) |
| `fx_eclipse_death` | 식광 (death) | 45×45 | center | #ff3a4a | mku/fx_eclipse_death.png (4프레임) |
| `fx_eclipse_flare` | 식광 (layer) | 55×55 | center | #ff3a4a | mku/fx_eclipse_flare.png (2프레임) |
| `fx_bit_casing` | 마기카이저 (debris2) 외 1곳 | 6×6 | center | #ff2a2a | mku/fx_bit_casing.png (4프레임) |
| `fx_bit_rail_slug` | 마기카이저 (redSunspots.shell) | 6×6 | center | #ff2a2a | mku/fx_bit_rail_slug.png (4프레임) |
| `fx_kaiser_cluster` | 마기카이저 (redSunspots.blastHit) 외 1곳 | 35×35 | center | #ff2a2a | mku/fx_kaiser_cluster.png (4프레임) |
| `fx_kaiser_cross_burst` | 마기카이저 (doomCommand.cross) | 45×45 | center | #ff2a2a | mku/fx_kaiser_cross_burst.png (4프레임) |
| `fx_kz_starfall` | 마기카이저 (doomCommand.net) 외 1곳 | 70×70 | center | #ff2a2a | mku/fx_kz_starfall.png (32프레임) |
| `fx_kz_emp` | 마기카이저 (unlock) 외 2곳 | 70×70 | center | #ff2a2a | mku/fx_kz_emp.png (31프레임) |
| `fx_kz_charge` | 마기카이저 (spinLaser.cast) 외 1곳 | 60×60 | center | #ff2a2a | mku/fx_kz_charge.png (29프레임) |
| `fx_kaiser_punch` | 마기카이저 (sectorHit) | 50×50 | center | #ff2a2a | mku/fx_kaiser_punch.png (4프레임) |
| `fx_kaiser_impact` | 마기카이저 (blastHit) | 35×35 | center | #ff2a2a | mku/fx_kaiser_impact.png (4프레임) |
| `fx_kz_lock` | 마기카이저 (blastWarn) | 20×20 | center | #ff2a2a | mku/fx_kz_lock.png (1프레임) |
| `fx_kaiser_laser_warn` | 마기카이저 (beamWarn) | 60×60 | center | #ff2a2a | mku/fx_kaiser_laser_warn.png (7프레임) |
| `fx_kaiser_missile` | 마기카이저 (missile) | 8×8 | center | #ff2a2a | mku/fx_kaiser_missile.png (4프레임) |
| `fx_kaiser_shock` | 마기카이저 (ringStart) | 45×45 | center | #ff2a2a | mku/fx_kaiser_shock.png (2프레임) |
| `fx_kaiser_muzzle` | 마기카이저 (lineLaser.cast) | 20×20 | center | #ff2a2a | mku/fx_kaiser_muzzle.png (3프레임) |
| `fx_kaiser_command` | 마기카이저 (safeHit) | 60×60 | center | #ff2a2a | mku/fx_kaiser_command.png (4프레임) |
| `fx_kaiser_cross` | 마기카이저 (doomCommand.cast) | 60×60 | center | #ff2a2a | mku/fx_kaiser_cross.png (4프레임) |
| `fx_kz_shard` | 마기카이저 (crimsonRain.shard) 외 1곳 | 12×12 | center | #ff2a2a | mku/fx_kz_shard.png (1프레임) |
| `fx_kz_implode` | 마기카이저 (doomCommand.implode) 외 1곳 | 70×70 | center | #ff2a2a | mku/fx_kz_implode.png (29프레임) |
| `fx_kz_death` | 마기카이저 (death) | 55×55 | center | #ff2a2a | mku/fx_kz_death.png (71프레임) |
| `fx_echo_spirits` | 선조의 잔상 (warCry.spirits) | 45×45 | center | #ff7a3a | mku/fx_echo_spirits.png (4프레임) |
| `fx_echo_cry_burst` | 선조의 잔상 (warCry.burst) | 45×45 | center | #ff7a3a | mku/fx_echo_cry_burst.png (4프레임) |
| `fx_echo_heart` | 선조의 잔상 (warCry.heart) | 25×25 | center | #ff7a3a | mku/fx_echo_heart.png (4프레임) |
| `fx_echo_cry_aura` | 선조의 잔상 (buffAura) | 35×35 | center | #ff7a3a | mku/fx_echo_cry_aura.png (4프레임) |
| `fx_echo_whirl_stomp` | 선조의 잔상 (whirlDash.stomp) | 35×35 | center | #ff7a3a | mku/fx_echo_whirl_stomp.png (4프레임) |
| `fx_echo_vortex` | 선조의 잔상 (whirlDash.vortex) 외 1곳 | 45×45 | center | #ff7a3a | mku/fx_echo_vortex.png (4프레임) |
| `fx_echo_whirl_trail` | 선조의 잔상 (whirlDash.dashTrail) | 60×60 | center | #ff7a3a | mku/fx_echo_whirl_trail.png (4프레임) |
| `fx_echo_bleed_warn` | 선조의 잔상 (bleedField.warn) | 30×30 | center | #ff7a3a | mku/fx_echo_bleed_warn.png (4프레임) |
| `fx_echo_bleed_loop` | 선조의 잔상 (bleedField.zone) | 30×30 | center | #ff7a3a | mku/fx_echo_bleed_loop.png (4프레임) |
| `fx_echo_break_impact` | 선조의 잔상 (groundBreak.blastHit) | 35×35 | center | #ff7a3a | mku/fx_echo_break_impact.png (4프레임) |
| `fx_echo_tomb` | 선조의 잔상 (groundBreak.tomb) 외 1곳 | 45×45 | center | #ff7a3a | mku/fx_echo_tomb.png (4프레임) |
| `fx_echo_rubble` | 선조의 잔상 (groundBreak.rubble) | 18×18 | center | #ff7a3a | mku/fx_echo_rubble.png (1프레임) |
| `fx_echo_shatter_impact` | 선조의 잔상 (earthShatter.blastHit) | 30×30 | center | #ff7a3a | mku/fx_echo_shatter_impact.png (4프레임) |
| `fx_echo_echo_slash` | 선조의 잔상 (echoSlash.sectorHit) | 45×45 | center | #ff7a3a | mku/fx_echo_echo_slash.png (4프레임) |
| `fx_echo_twin_moon` | 선조의 잔상 (echoSlash.finish) | 45×45 | center | #ff7a3a | mku/fx_echo_twin_moon.png (4프레임) |
| `fx_echo_chain` | 선조의 잔상 (deadChain.chain) | 55×55 | center | #ff7a3a | mku/fx_echo_chain.png (4프레임) |
| `fx_echo_return` | 선조의 잔상 (ancestorsReturn.blastHit) 외 1곳 | 55×55 | center | #ff7a3a | mku/fx_echo_return.png (4프레임) |
| `fx_royal_silent_shift` | 왕속특무 마기법사 (blinkBarrage.shift) | 40×40 | center | #b05aff | mku/fx_royal_silent_shift.png (4프레임) |
| `fx_royal_blink_flash` | 왕속특무 마기법사 (blinkBarrage.flash) 외 1곳 | 35×35 | center | #b05aff | mku/fx_royal_blink_flash.png (4프레임) |
| `fx_royal_blink_ring` | 왕속특무 마기법사 (blinkBarrage.ring) 외 1곳 | 40×40 | center | #b05aff | mku/fx_royal_blink_ring.png (4프레임) |
| `fx_royal_bullet` | 왕속특무 마기법사 (bullet) | 6×6 | center | #b05aff | mku/fx_royal_bullet.png (4프레임) |
| `fx_royal_laser` | 왕속특무 마기법사 (greatLaser.beam) | 80×80 | center | #b05aff | mku/fx_royal_laser.png (3프레임) |
| `fx_royal_laser_warn` | 왕속특무 마기법사 (greatLaser.beamWarn) | 80×80 | center | #b05aff | mku/fx_royal_laser_warn.png (4프레임) |
| `fx_royal_laser_muzzle` | 왕속특무 마기법사 (greatLaser.muzzle) | 30×30 | center | #b05aff | mku/fx_royal_laser_muzzle.png (4프레임) |
| `fx_royal_clone_shatter` | 왕속특무 마기법사 (clones.shatter) 외 1곳 | 30×30 | center | #b05aff | mku/fx_royal_clone_shatter.png (4프레임) |
| `fx_royal_strike_trail` | 왕속특무 마기법사 (magiStrike.dashTrail) | 50×50 | center | #b05aff | mku/fx_royal_strike_trail.png (4프레임) |
| `fx_royal_claw` | 왕속특무 마기법사 (magiStrike.claw) | 50×50 | center | #c8102e | mku/fx_royal_claw.png (4프레임) |
| `fx_royal_finisher` | 왕속특무 마기법사 (magiStrike.finisher) | 50×50 | center | #c8102e | mku/fx_royal_finisher.png (4프레임) |
| `fx_royal_strike_swipe` | 왕속특무 마기법사 (magiStrike.sectorHit) 외 1곳 | 40×40 | center | #b05aff | mku/fx_royal_strike_swipe.png (4프레임) |
| `fx_royal_mark` | 왕속특무 마기법사 (royalMark.mark) 외 1곳 | 25×25 | center | #b05aff | mku/fx_royal_mark.png (4프레임) |
| `fx_royal_seeker` | 왕속특무 마기법사 (royalMark.seeker) | 7×7 | center | #b05aff | mku/fx_royal_seeker.png (4프레임) |
| `fx_royal_pierce` | 왕속특무 마기법사 (piercingLine.pierce) | 60×60 | center | #b05aff | mku/fx_royal_pierce.png (4프레임) |
| `fx_royal_seal_edict` | 왕속특무 마기법사 (sealEdict.seal) | 45×45 | center | #b05aff | mku/fx_royal_seal_edict.png (4프레임) |
| `fx_royal_black_lance` | 왕속특무 마기법사 (sealEdict.blastHit) | 45×45 | center | #b05aff | mku/fx_royal_black_lance.png (4프레임) |
| `fx_royal_confiscate` | 왕속특무 마기법사 (finalDecree.confiscate) | 45×45 | center | #b05aff | mku/fx_royal_confiscate.png (4프레임) |
| `fx_royal_final_decree` | 왕속특무 마기법사 (finalDecree.decree) | 60×60 | center | #b05aff | mku/fx_royal_final_decree.png (4프레임) |
| `fx_orion_prayer` | 오리온의 성전사 (holySwords.prayer) 외 1곳 | 45×45 | center | #ffd23f | mku/fx_orion_prayer.png (4프레임) |
| `fx_orion_sword` | 오리온의 성전사 (holySwords.sword) 외 1곳 | 20×20 | center | #ffd23f | mku/fx_orion_sword.png (3프레임) |
| `fx_orion_sword_warn` | 오리온의 성전사 (holySwords.blastWarn) 외 1곳 | 25×25 | center | #ffd23f | mku/fx_orion_sword_warn.png (4프레임) |
| `fx_orion_sword_impact` | 오리온의 성전사 (holySwords.blastHit) 외 1곳 | 30×30 | center | #ffd23f | mku/fx_orion_sword_impact.png (4프레임) |
| `fx_orion_mace_fan` | 오리온의 성전사 (maceSmash.sectorHit) | 40×40 | center | #ffd23f | mku/fx_orion_mace_fan.png (4프레임) |
| `fx_orion_star_mace` | 오리온의 성전사 (maceSmash.starMace) | 45×45 | center | #ffd23f | mku/fx_orion_star_mace.png (4프레임) |
| `fx_orion_barrier` | 오리온의 성전사 (shieldThrow.barrier) | 45×45 | center | #ffd23f | mku/fx_orion_barrier.png (4프레임) |
| `fx_orion_shield` | 오리온의 성전사 (shieldThrow.shield) | 9×9 | center | #ffd23f | mku/fx_orion_shield.png (4프레임) |
| `fx_orion_shield_spark` | 오리온의 성전사 (shieldThrow.spark) | 15×15 | center | #ffd23f | mku/fx_orion_shield_spark.png (3프레임) |
| `fx_orion_judgment` | 오리온의 성전사 (judgment.cross) | 80×80 | center | #ffd23f | mku/fx_orion_judgment.png (4프레임) |
| `fx_orion_falling_star` | 오리온의 성전사 (fallingStar.blastHit) 외 1곳 | 45×45 | center | #ffd23f | mku/fx_orion_falling_star.png (4프레임) |
| `fx_orion_belt` | 오리온의 성전사 (beltSanctuary.zone) | 45×45 | center | #ffd23f | mku/fx_orion_belt.png (4프레임) |
| `fx_orion_oath` | 오리온의 성전사 (hunterOath.oath) | 35×35 | center | #ffd23f | mku/fx_orion_oath.png (4프레임) |
| `fx_orion_star_swords` | 오리온의 성전사 (hunterOath.blastHit) | 45×45 | center | #ffd23f | mku/fx_orion_star_swords.png (4프레임) |
| `fx_orion_star_hunt` | 오리온의 성전사 (starHunt.sectorHit) | 60×60 | center | #ffd23f | mku/fx_orion_star_hunt.png (4프레임) |
| `fx_hit_tech` | 타격 불꽃(기술) | 10×10 | center | #5ad0ff | mku/fx_hit_tech.png (1프레임) |
| `fx_hit_magic` | 타격 불꽃(마기) | 10×10 | center | #c08aff | mku/fx_hit_magic.png (1프레임) |
| `fx_hit_physical` | 타격 불꽃(물리) | 10×10 | center | #ffffff | mku/fx_hit_physical.png (1프레임) |
| `fx_explosion` | 폭발 | 30×30 | center | #ff5a3a | mku/fx_explosion.png (5프레임) |
| `fx_elite_burst` | 엘리트 처치 폭발 | 34×34 | center | #c08aff | mku/fx_elite_burst.png (1프레임) |
| `fx_spawn` | 적 소환 연기 | 20×20 | center | #8a5ad9 | mku/fx_spawn.png (1프레임) |
| `fx_death_dark` | 적 처치 — 핏덩이와 떠오르는 영혼 (pixelfx) | 30×30 | center | #8e1a2e | mku/fx_death_dark.png (19프레임) |
