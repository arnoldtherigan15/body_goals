export interface Machine {
  id: string
  name: string
  /** how to recognise it on the gym floor */
  look: string
  /** exercises done on it; the first one with a photo is the cover */
  exercises: string[]
}

export const MACHINES: Machine[] = [
  { id: 'leg-press', name: 'Leg Press', look: 'Duduk rebahan, kaki mendorong papan besar miring ke atas.', exercises: ['Leg_Press', 'x_single_leg_press', 'Narrow_Stance_Leg_Press', 'Calf_Press_On_The_Leg_Press_Machine'] },
  { id: 'hack-squat', name: 'Hack Squat', look: 'Berdiri bersandar di papan miring, bahu di bawah bantalan, lalu jongkok.', exercises: ['Hack_Squat', 'Narrow_Stance_Hack_Squats', 'Lying_Machine_Squat'] },
  { id: 'pendulum-squat', name: 'Pendulum Squat', look: 'Mirip hack squat, tapi lengan mesinnya mengayun melengkung.', exercises: ['x_pendulum_squat'] },
  { id: 'belt-squat', name: 'Belt Squat', look: 'Berdiri di pijakan dengan sabuk beban di pinggul, lalu jongkok.', exercises: ['x_belt_squat'] },
  { id: 'hip-thrust', name: 'Hip Thrust / Glute Drive', look: 'Setengah rebahan, sabuk di pinggul, dorong pinggul ke atas (pantat).', exercises: ['x_hip_thrust_machine'] },
  { id: 'glute-kickback', name: 'Glute Kickback Machine', look: 'Bertumpu ke depan, satu kaki mendorong papan ke belakang (pantat).', exercises: ['x_glute_kickback_machine'] },
  { id: 'leg-extension', name: 'Leg Extension', look: 'Duduk, tulang kering menendang bantalan ke atas (paha depan).', exercises: ['Leg_Extensions', 'Single-Leg_Leg_Extension'] },
  { id: 'lying-leg-curl', name: 'Lying Leg Curl', look: 'Tengkurap, tumit menarik bantalan ke arah pantat (paha belakang).', exercises: ['Lying_Leg_Curls'] },
  { id: 'seated-leg-curl', name: 'Seated Leg Curl', look: 'Duduk, betis menekan bantalan ke bawah (paha belakang).', exercises: ['Seated_Leg_Curl'] },
  { id: 'standing-leg-curl', name: 'Standing Leg Curl', look: 'Berdiri, tekuk satu kaki ke belakang (paha belakang).', exercises: ['Standing_Leg_Curl'] },
  { id: 'abductor', name: 'Hip Abductor (buka paha)', look: 'Duduk, bantalan di luar lutut, paha didorong membuka.', exercises: ['Thigh_Abductor'] },
  { id: 'adductor', name: 'Hip Adductor (tutup paha)', look: 'Duduk, bantalan di dalam lutut, paha dirapatkan.', exercises: ['Thigh_Adductor'] },
  { id: 'standing-calf', name: 'Standing Calf Raise', look: 'Berdiri dengan bantalan di bahu, lalu jinjit (betis).', exercises: ['Standing_Calf_Raises', 'Calf-Machine_Shoulder_Shrug'] },
  { id: 'seated-calf', name: 'Seated Calf Raise', look: 'Duduk dengan bantalan di atas lutut, lalu jinjit (betis).', exercises: ['Seated_Calf_Raise'] },
  { id: 'calf-press', name: 'Calf Press', look: 'Duduk, ujung kaki mendorong pijakan (betis).', exercises: ['Calf_Press'] },
  { id: 'glute-ham', name: 'Glute Ham / Reverse Hyper', look: 'Bangku tengkurap dengan penahan kaki (pantat dan paha belakang).', exercises: ['Glute_Ham_Raise', 'Reverse_Hyperextension'] },
  { id: 'chest-press', name: 'Chest Press', look: 'Duduk, dorong dua pegangan ke depan dada.', exercises: ['Machine_Bench_Press', 'Leverage_Chest_Press'] },
  { id: 'incline-chest-press', name: 'Incline / Decline Chest Press', look: 'Mirip chest press, tapi arah dorongnya serong ke atas atau ke bawah.', exercises: ['Leverage_Incline_Chest_Press', 'Leverage_Decline_Chest_Press'] },
  { id: 'pec-deck', name: 'Pec Deck / Chest Fly', look: 'Duduk, dua lengan mesin dirapatkan di depan dada. Sering bisa dibalik buat bahu belakang.', exercises: ['Butterfly', 'Reverse_Machine_Flyes'] },
  { id: 'shoulder-press', name: 'Shoulder Press', look: 'Duduk, dorong dua pegangan ke atas kepala.', exercises: ['Machine_Shoulder_Military_Press', 'Leverage_Shoulder_Press'] },
  { id: 'assisted-pull-up', name: 'Assisted Pull-Up / Dip', look: 'Palang pull-up dengan bantalan lutut yang mendorong badan ke atas. Biasanya bisa buat dip juga.', exercises: ['x_assisted_pull_up', 'x_assisted_chin_up', 'x_assisted_neutral_chin_up', 'x_assisted_dip'] },
  { id: 'lat-pulldown', name: 'Lat Pulldown', look: 'Duduk dengan paha terkunci bantalan, tarik palang panjang dari atas ke dada.', exercises: ['Wide-Grip_Lat_Pulldown', 'Close-Grip_Front_Lat_Pulldown', 'Full_Range-Of-Motion_Lat_Pulldown', 'One_Arm_Lat_Pulldown', 'Underhand_Cable_Pulldowns', 'V-Bar_Pulldown', 'x_neutral_pulldown', 'Wide-Grip_Pulldown_Behind_The_Neck', 'Rocky_Pull-Ups_Pulldowns'] },
  { id: 'seated-row', name: 'Seated Cable Row', look: 'Duduk dengan kaki di pijakan, tarik pegangan kabel ke perut.', exercises: ['Seated_Cable_Rows', 'Elevated_Cable_Rows', 'Seated_One-arm_Cable_Pulley_Rows', 'x_wide_cable_row', 'Low_Pulley_Row_To_Neck'] },
  { id: 'row-machine', name: 'Row Machine', look: 'Duduk, dada menempel bantalan, tarik dua lengan mesin ke belakang.', exercises: ['Leverage_Iso_Row', 'Leverage_High_Row', 'x_chest_supported_row'] },
  { id: 'plate-pulldown', name: 'Pulldown Piringan (Plate-Loaded)', look: 'Seperti lat pulldown, tapi pakai dua lengan mesin dan piringan beban, bukan kabel.', exercises: ['x_plate_pulldown'] },
  { id: 'pullover', name: 'Pullover Machine', look: 'Duduk, siku di bantalan, tekan palang dari atas kepala ke perut.', exercises: ['x_pullover_machine'] },
  { id: 'back-extension', name: 'Back Extension', look: 'Duduk, dorong bantalan ke belakang dengan punggung (punggung bawah).', exercises: ['x_back_extension_machine'] },
  { id: 'tbar-row', name: 'T-Bar Row', look: 'Tengkurap atau condong di bantalan, tarik palang beban ke dada.', exercises: ['Lying_T-Bar_Row'] },
  { id: 'lateral-raise', name: 'Lateral Raise Machine', look: 'Duduk, dua bantalan di luar lengan, angkat lengan ke samping (bahu samping).', exercises: ['x_lateral_raise_machine'] },
  { id: 'bicep-curl', name: 'Bicep / Preacher Curl', look: 'Duduk, lengan atas di bantalan miring, tekuk siku.', exercises: ['Machine_Preacher_Curls', 'Machine_Bicep_Curl'] },
  { id: 'tricep', name: 'Triceps Extension', look: 'Duduk, siku di bantalan, luruskan lengan melawan beban.', exercises: ['Machine_Triceps_Extension'] },
  { id: 'dip', name: 'Dip Machine', look: 'Duduk, dorong dua pegangan di samping badan ke bawah.', exercises: ['Dip_Machine'] },
  { id: 'ab-crunch', name: 'Ab Crunch', look: 'Duduk, tekuk badan ke depan melawan beban (perut).', exercises: ['Ab_Crunch_Machine'] },
  { id: 'torso-rotation', name: 'Torso Rotation', look: 'Duduk, putar badan ke kiri atau kanan melawan beban (perut samping).', exercises: ['x_torso_rotation_machine'] },
  { id: 'cable', name: 'Cable Tower / Crossover', look: 'Tiang dengan kabel dan katrol yang bisa dinaik-turunkan, pegangannya bisa diganti.', exercises: ['Cable_Crossover'] },
  { id: 'smith', name: 'Smith Machine', look: 'Barbell yang menempel di rel, geraknya cuma naik-turun lurus.', exercises: ['Smith_Machine_Squat', 'Chair_Squat', 'Decline_Smith_Press', 'Lunge_Sprint', 'Smith_Single-Leg_Split_Squat'] },
  { id: 'leverage-deadlift', name: 'Deadlift / Shrug Machine', look: 'Berdiri di antara dua pegangan beban, angkat dari bawah.', exercises: ['Leverage_Deadlift', 'Leverage_Shrug'] },
  { id: 'treadmill', name: 'Treadmill', look: 'Lari atau jalan di atas ban berjalan.', exercises: ['Running_Treadmill', 'Jogging_Treadmill', 'Walking_Treadmill', 'Assault_Runner'] },
  { id: 'bike', name: 'Sepeda Statis', look: 'Sepeda diam di tempat, ada yang tegak dan ada yang bersandar.', exercises: ['Bicycling_Stationary', 'Recumbent_Bike', 'Fan_Bike'] },
  { id: 'elliptical', name: 'Elliptical', look: 'Kaki di dua pedal lebar yang mengayun, tangan ikut maju-mundur.', exercises: ['Elliptical_Trainer'] },
  { id: 'rower', name: 'Rowing Machine', look: 'Duduk di kursi geser, tarik tali seperti mendayung.', exercises: ['Rowing_Stationary'] },
  { id: 'stairs', name: 'Stair Climber', look: 'Tangga berjalan atau pedal naik tangga.', exercises: ['Stairmaster', 'Step_Mill'] },
]
