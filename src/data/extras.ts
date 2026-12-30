import type { Exercise } from '../types'

/** Common gym exercises that free-exercise-db lacks. Instructions are our own; photos come from the user. */
type Row = [id: string, name: string, equipment: string, primary: string[], secondary: string[], mechanic: 'compound' | 'isolation', force: 'push' | 'pull', steps: string[], level?: string]

const ASSIST = 'Atur beban bantuan. Makin besar angkanya, makin ringan. Mulai dari sekitar setengah berat badan.'

const ROWS: Row[] = [
  // back
  ['x_assisted_pull_up', 'Assisted Pull-Up (Machine)', 'machine', ['lats'], ['biceps', 'middle back'], 'compound', 'pull', [ASSIST, 'Pegang palang lebih lebar dari bahu, telapak menghadap ke depan, lalu taruh lutut di bantalan.', 'Turunkan bahu dulu, lalu tarik siku ke arah pinggang sampai dagu melewati palang.', 'Turun pelan 2–3 detik sampai lengan hampir lurus.']],
  ['x_assisted_chin_up', 'Assisted Chin-Up (Machine)', 'machine', ['lats'], ['biceps', 'middle back'], 'compound', 'pull', [ASSIST, 'Pegang palang selebar bahu, telapak menghadap ke wajah, lalu taruh lutut di bantalan.', 'Tarik badan sampai dagu melewati palang, siku tetap dekat badan.', 'Turun pelan sampai lengan hampir lurus.']],
  ['x_assisted_neutral_chin_up', 'Assisted Neutral-Grip Chin-Up (Machine)', 'machine', ['lats'], ['biceps', 'middle back'], 'compound', 'pull', [ASSIST, 'Pegang dua handle yang sejajar, telapak saling berhadapan, lalu taruh lutut di bantalan.', 'Tarik siku ke bawah dan ke belakang sampai dagu setinggi handle.', 'Turun terkontrol, jangan menjatuhkan badan.']],
  ['x_neutral_pull_up', 'Neutral-Grip Pull-Up', 'body only', ['lats'], ['biceps', 'middle back'], 'compound', 'pull', ['Gantung di handle sejajar, telapak saling berhadapan.', 'Kencangkan perut, tarik siku ke arah pinggang sampai dagu melewati handle.', 'Turun pelan sampai lengan lurus.'], 'intermediate'],
  ['x_plate_pulldown', 'Lat Pulldown (Plate-Loaded Machine)', 'machine', ['lats'], ['biceps', 'middle back'], 'compound', 'pull', ['Pasang piringan beban, atur bantalan supaya paha terkunci.', 'Tarik handle ke arah dada atas, dada tetap terangkat.', 'Lepas pelan ke atas sampai lat terasa meregang.']],
  ['x_neutral_pulldown', 'Neutral-Grip Lat Pulldown', 'cable', ['lats'], ['biceps', 'middle back'], 'compound', 'pull', ['Pasang bar dengan pegangan sejajar, duduk, kunci paha di bawah bantalan.', 'Tarik ke dada atas sambil menurunkan bahu, jangan mengayun badan.', 'Kembali pelan sampai lengan hampir lurus.']],
  ['x_wide_cable_row', 'Wide-Grip Seated Cable Row', 'cable', ['middle back'], ['lats', 'shoulders', 'biceps'], 'compound', 'pull', ['Pasang bar lebar, duduk tegak, lutut sedikit ditekuk.', 'Tarik bar ke perut atas dengan siku membuka, rapatkan tulang belikat.', 'Luruskan lengan pelan tanpa membungkuk.']],
  ['x_chest_supported_row', 'Chest-Supported Row (Machine)', 'machine', ['middle back'], ['lats', 'biceps'], 'compound', 'pull', ['Atur tinggi kursi supaya handle setinggi dada bawah, tempelkan dada ke bantalan.', 'Tarik siku ke belakang dan rapatkan tulang belikat.', 'Kembali pelan, dada tetap menempel.']],
  ['x_pullover_machine', 'Pullover (Machine)', 'machine', ['lats'], ['chest', 'triceps'], 'isolation', 'pull', ['Duduk, kunci sabuk kalau ada, taruh siku di bantalan.', 'Tekan siku ke bawah membentuk busur sampai ke samping badan.', 'Kembali pelan sampai lat meregang.']],
  ['x_pendlay_row', 'Pendlay Row (Barbell)', 'barbell', ['middle back'], ['lats', 'biceps', 'lower back'], 'compound', 'pull', ['Tekuk pinggul sampai punggung hampir sejajar lantai, barbell di lantai.', 'Tarik barbell cepat ke perut atas tanpa mengangkat badan.', 'Turunkan sampai menyentuh lantai, ulangi dari posisi diam.'], 'intermediate'],
  ['x_back_extension_machine', 'Back Extension (Machine)', 'machine', ['lower back'], ['glutes'], 'isolation', 'pull', ['Duduk, bantalan menempel di punggung atas, kaki di pijakan.', 'Dorong badan ke belakang sampai tegak, jangan melengkung berlebihan.', 'Kembali ke depan pelan.']],
  // chest / triceps
  ['x_assisted_dip', 'Assisted Dip (Machine)', 'machine', ['chest'], ['triceps', 'shoulders'], 'compound', 'push', [ASSIST, 'Pegang dua palang, lutut di bantalan, badan sedikit condong ke depan.', 'Turun sampai siku sekitar 90 derajat, jangan memaksa bahu.', 'Dorong ke atas sampai lengan hampir lurus.']],
  ['x_dumbbell_skullcrusher', 'Skullcrusher (Dumbbell)', 'dumbbell', ['triceps'], [], 'isolation', 'push', ['Berbaring, angkat dua dumbbell di atas dada, telapak saling berhadapan.', 'Tekuk siku dan turunkan dumbbell ke samping kepala, lengan atas diam.', 'Luruskan siku sampai atas lagi.']],
  // shoulders
  ['x_lateral_raise_machine', 'Lateral Raise (Machine)', 'machine', ['shoulders'], ['traps'], 'isolation', 'push', ['Atur kursi supaya poros mesin sejajar dengan bahu, lengan menempel di bantalan.', 'Angkat lengan ke samping sampai setinggi bahu.', 'Turun pelan, jangan mengangkat bahu ke telinga.']],
  ['x_cable_lateral_raise', 'Single-Arm Lateral Raise (Cable)', 'cable', ['shoulders'], ['traps'], 'isolation', 'push', ['Setel katrol paling bawah, berdiri menyamping, pegang handle dengan tangan yang jauh.', 'Angkat lengan ke samping sampai setinggi bahu, siku sedikit ditekuk.', 'Turun pelan, lalu ganti sisi.']],
  // biceps
  ['x_bayesian_curl', 'Bayesian Curl (Cable)', 'cable', ['biceps'], ['forearms'], 'isolation', 'pull', ['Setel katrol rendah, berdiri membelakangi mesin, lengan agak di belakang badan.', 'Tekuk siku tanpa menggerakkan lengan atas ke depan.', 'Luruskan pelan sampai bicep meregang.']],
  // legs / glutes
  ['x_bulgarian_split_squat', 'Bulgarian Split Squat (Dumbbell)', 'dumbbell', ['quadriceps'], ['glutes', 'hamstrings'], 'compound', 'push', ['Berdiri selangkah di depan bangku, punggung kaki belakang di atas bangku.', 'Turun lurus sampai paha depan hampir sejajar lantai.', 'Dorong lewat tumit kaki depan. Selesaikan satu sisi, lalu ganti.'], 'intermediate'],
  ['x_dumbbell_rdl', 'Romanian Deadlift (Dumbbell)', 'dumbbell', ['hamstrings'], ['glutes', 'lower back'], 'compound', 'pull', ['Berdiri, dumbbell di depan paha, lutut sedikit ditekuk.', 'Dorong pinggul ke belakang, dumbbell turun dekat kaki, punggung lurus.', 'Berhenti saat paha belakang meregang, lalu dorong pinggul ke depan.']],
  ['x_single_leg_press', 'Single-Leg Press', 'machine', ['quadriceps'], ['glutes', 'hamstrings'], 'compound', 'push', ['Duduk di mesin leg press, satu kaki di tengah papan.', 'Turunkan sampai lutut sekitar 90 derajat, pinggul tetap menempel.', 'Dorong tanpa mengunci lutut, lalu ganti sisi.']],
  ['x_hip_thrust_machine', 'Hip Thrust (Machine)', 'machine', ['glutes'], ['hamstrings'], 'compound', 'push', ['Punggung atas bersandar, sabuk atau bantalan di pinggul, kaki selebar bahu.', 'Dorong pinggul ke atas sampai badan lurus, tahan 1 detik.', 'Turun pelan tanpa melepas ketegangan.']],
  ['x_glute_kickback_machine', 'Glute Kickback (Machine)', 'machine', ['glutes'], ['hamstrings'], 'isolation', 'push', ['Dada atau siku menempel di bantalan, satu kaki di papan dorong.', 'Dorong kaki ke belakang sampai pinggul lurus.', 'Kembali pelan, jangan melengkungkan pinggang.']],
  ['x_pendulum_squat', 'Pendulum Squat (Machine)', 'machine', ['quadriceps'], ['glutes'], 'compound', 'push', ['Bahu di bawah bantalan, punggung menempel, kaki di tengah papan.', 'Lepas pengaman, turun sedalam yang nyaman.', 'Dorong ke atas tanpa mengunci lutut.'], 'intermediate'],
  ['x_belt_squat', 'Belt Squat (Machine)', 'machine', ['quadriceps'], ['glutes'], 'compound', 'push', ['Pasang sabuk di pinggul, berdiri di pijakan.', 'Lepas pengaman dan jongkok dengan dada tegak.', 'Dorong lewat seluruh telapak kaki.']],
  ['x_nordic_curl', 'Nordic Hamstring Curl', 'body only', ['hamstrings'], ['glutes'], 'isolation', 'pull', ['Berlutut di matras, pergelangan kaki ditahan.', 'Condongkan badan ke depan sepelan mungkin, pinggul tetap lurus.', 'Tahan dengan tangan di bawah, lalu dorong balik.'], 'expert'],
  // core
  ['x_torso_rotation_machine', 'Torso Rotation (Machine)', 'machine', ['abdominals'], [], 'isolation', 'pull', ['Duduk tegak, kunci paha, pilih beban ringan dulu.', 'Putar badan pelan ke satu sisi memakai otot perut samping.', 'Kembali terkontrol, lalu ganti sisi.']],
]

export const EXTRAS: Exercise[] = ROWS.map(([id, name, equipment, primary, secondary, mechanic, force, instructions, level = 'beginner']) => ({
  id, name, primary, secondary, equipment, category: 'strength', level, mechanic, force, instructions, images: [],
}))

/** On these the weight is help from the machine: a lower number is harder. */
const ASSISTED = new Set(['x_assisted_pull_up', 'x_assisted_chin_up', 'x_assisted_neutral_chin_up', 'x_assisted_dip'])
export const isAssisted = (exerciseId: string) => ASSISTED.has(exerciseId)
