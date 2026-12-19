// Music player library. Each song's mp3 goes in /public/music, named as in `src`.
// Until a file is there, that song shows in its playlist but says it can't load.
// Track art falls back to the playlist cover.

export type Track = {
  id: string
  title: string
  artist: string
  src: string
  cover?: string
}

export type Playlist = {
  id: string
  name: string
  description: string
  cover?: string
  trackIds: string[]
}

export const tracks: Track[] = [
  { id: 'riptide', title: 'Riptide', artist: 'Vance Joy', src: '/music/riptide.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'harvey', title: 'Harvey', artist: 'Her\'s', src: '/music/harvey.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'what-once-was', title: 'What Once Was', artist: 'Her\'s', src: '/music/what-once-was.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'sailor-song', title: 'Sailor Song', artist: 'Gigi Perez', src: '/music/sailor-song.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'where-d-all-the-time-go', title: 'Where\'d All the Time Go?', artist: 'Dr. Dog', src: '/music/where-d-all-the-time-go.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'no-other-heart', title: 'No Other Heart', artist: 'Mac DeMarco', src: '/music/no-other-heart.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'pretty-girl', title: 'Pretty Girl', artist: 'Clairo', src: '/music/pretty-girl.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'young', title: 'Young', artist: 'Vacations', src: '/music/young.mp3', cover: '/music/covers/touch-grass.webp' },
  { id: 'disco', title: 'Disco', artist: 'Surf Curse', src: '/music/disco.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'tek-it', title: 'Tek It', artist: 'Cafuné', src: '/music/tek-it.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'electric-love', title: 'Electric Love', artist: 'BØRNS', src: '/music/electric-love.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'babydoll', title: 'Babydoll', artist: 'Dominic Fike', src: '/music/babydoll.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'wait-a-minute', title: 'Wait a Minute!', artist: 'WILLOW', src: '/music/wait-a-minute.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'city-of-angels', title: 'CITY OF ANGELS', artist: '24kGoldn', src: '/music/city-of-angels.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'sunflower', title: 'Sunflower', artist: 'Post Malone, Swae Lee', src: '/music/sunflower.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'counting-stars', title: 'Counting Stars', artist: 'OneRepublic', src: '/music/counting-stars.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'adventure-of-a-lifetime', title: 'Adventure of a Lifetime', artist: 'Coldplay', src: '/music/adventure-of-a-lifetime.mp3', cover: '/music/covers/chrome-sky.webp' },
  { id: 'are-you-bored-yet', title: 'Are You Bored Yet?', artist: 'Wallows, Clairo', src: '/music/are-you-bored-yet.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'we-fell-in-love-in-october', title: 'we fell in love in october', artist: 'girl in red', src: '/music/we-fell-in-love-in-october.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'love-me-not', title: 'Love Me Not', artist: 'Ravyn Lenae, Rex Orange County', src: '/music/love-me-not.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'the-perfect-pair', title: 'the perfect pair', artist: 'beabadoobee', src: '/music/the-perfect-pair.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'looking-out-for-you', title: 'Looking Out for You', artist: 'Joy Again', src: '/music/looking-out-for-you.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'teenage-dirtbag', title: 'Teenage Dirtbag', artist: 'Wheatus', src: '/music/teenage-dirtbag.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'the-reason', title: 'The Reason', artist: 'Hoobastank', src: '/music/the-reason.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'feel-good-inc', title: 'Feel Good Inc.', artist: 'Gorillaz, De La Soul', src: '/music/feel-good-inc.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'take-me-out', title: 'Take Me Out', artist: 'Franz Ferdinand', src: '/music/take-me-out.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'sexyback', title: 'SexyBack', artist: 'Justin Timberlake, Timbaland', src: '/music/sexyback.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'lady-hear-me-tonight', title: 'Lady (Hear Me Tonight)', artist: 'Modjo', src: '/music/lady-hear-me-tonight.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'mimi-s-delivery-service', title: 'Mimi\'s Delivery Service', artist: 'Good Kid', src: '/music/mimi-s-delivery-service.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'looping-the-rooms', title: 'Looping the Rooms', artist: 'rusino, Hatsune Miku', src: '/music/looping-the-rooms.mp3', cover: '/music/covers/aero-dreams.webp' },
  { id: 'let-down', title: 'Let Down', artist: 'Radiohead', src: '/music/let-down.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'do-i-wanna-know', title: 'Do I Wanna Know?', artist: 'Arctic Monkeys', src: '/music/do-i-wanna-know.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'softcore', title: 'Softcore', artist: 'The Neighbourhood', src: '/music/softcore.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'reflections', title: 'Reflections', artist: 'The Neighbourhood', src: '/music/reflections.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'apocalypse', title: 'Apocalypse', artist: 'Cigarettes After Sex', src: '/music/apocalypse.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'slow-dancing-in-the-dark', title: 'SLOW DANCING IN THE DARK', artist: 'Joji', src: '/music/slow-dancing-in-the-dark.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'die-for-you', title: 'Die For You', artist: 'Joji', src: '/music/die-for-you.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'back-to-friends', title: 'back to friends', artist: 'sombr', src: '/music/back-to-friends.mp3', cover: '/music/covers/lost-signal.webp' },
  { id: 'let-it-happen', title: 'Let It Happen', artist: 'Tame Impala', src: '/music/let-it-happen.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'borderline', title: 'Borderline', artist: 'Tame Impala', src: '/music/borderline.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'the-less-i-know-the-better', title: 'The Less I Know The Better', artist: 'Tame Impala', src: '/music/the-less-i-know-the-better.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'earrings', title: 'Earrings', artist: 'Malcolm Todd', src: '/music/earrings.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'self-aware', title: 'Self Aware', artist: 'Temper City', src: '/music/self-aware.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'stress-relief', title: 'Stress Relief', artist: 'late night drive home', src: '/music/stress-relief.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'hide-cs01-version', title: 'Hide (CS01 Version)', artist: 'Dorian Concept', src: '/music/hide-cs01-version.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'under-your-spell', title: 'Under Your Spell', artist: 'Snow Strippers', src: '/music/under-your-spell.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: '3-00-am', title: '3:00 Am', artist: 'Zach Diamond', src: '/music/3-00-am.mp3', cover: '/music/covers/3am-orbit.webp' },
  { id: 'i-love-you-so', title: 'I Love You So', artist: 'The Walters', src: '/music/i-love-you-so.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'sweet-boy', title: 'Sweet Boy', artist: 'Malcolm Todd', src: '/music/sweet-boy.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'lovers-rock', title: 'Lovers Rock', artist: 'TV Girl', src: '/music/lovers-rock.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'duvet', title: 'Duvet', artist: 'bôa', src: '/music/duvet.mp3', cover: '/music/covers/golden-hour.webp' },
  { id: 'roommates', title: 'Roommates', artist: 'Malcolm Todd', src: '/music/roommates.mp3', cover: '/music/covers/golden-hour.webp' },
]

// Hryday's six playlists, day to night. Songs picked from his 2026 Wrapped, On Repeat and Liked Songs.
export const playlists: Playlist[] = [
  { id: 'touch-grass', name: 'touch grass', description: 'offline, outside, slowing down', cover: '/music/covers/touch-grass.webp', trackIds: ['riptide', 'harvey', 'what-once-was', 'sailor-song', 'where-d-all-the-time-go', 'no-other-heart', 'pretty-girl', 'young'] },
  { id: 'chrome-sky', name: 'chrome sky', description: 'bright, shiny, main character', cover: '/music/covers/chrome-sky.webp', trackIds: ['disco', 'tek-it', 'electric-love', 'babydoll', 'wait-a-minute', 'city-of-angels', 'sunflower', 'counting-stars', 'adventure-of-a-lifetime'] },
  { id: 'golden-hour', name: 'golden hour', description: 'warm, nostalgic, sunset songs', cover: '/music/covers/golden-hour.webp', trackIds: ['are-you-bored-yet', 'i-love-you-so', 'we-fell-in-love-in-october', 'love-me-not', 'the-perfect-pair', 'looking-out-for-you', 'sweet-boy', 'lovers-rock', 'duvet', 'roommates'] },
  { id: 'aero-dreams', name: 'aero dreams', description: 'early-2000s, frutiger aero era', cover: '/music/covers/aero-dreams.webp', trackIds: ['teenage-dirtbag', 'the-reason', 'feel-good-inc', 'take-me-out', 'sexyback', 'lady-hear-me-tonight', 'mimi-s-delivery-service', 'looping-the-rooms'] },
  { id: 'lost-signal', name: 'lost signal', description: 'headphones on, rainy day', cover: '/music/covers/lost-signal.webp', trackIds: ['let-down', 'do-i-wanna-know', 'softcore', 'reflections', 'apocalypse', 'slow-dancing-in-the-dark', 'die-for-you', 'back-to-friends'] },
  { id: '3am-orbit', name: '3am orbit', description: 'deep focus for late-night builds', cover: '/music/covers/3am-orbit.webp', trackIds: ['let-it-happen', 'borderline', 'the-less-i-know-the-better', 'earrings', 'self-aware', 'stress-relief', 'hide-cs01-version', 'under-your-spell', '3-00-am'] },
]
