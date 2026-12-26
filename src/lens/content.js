// The one line each stop shows in the viewfinder. Everything longer lives
// on the print.
export const subjects = {
  rest: { title: 'Nayeem Rahman' },
  about: { title: 'Memory & connection' },
  work: { title: 'Things I’m building' },
  photos: { title: 'Places that stayed' },
  contact: { title: 'Say hello' },
};

export const about =
  'I like building things that focus on memories and connection, usually through code and photography.';

export const projects = [
  {
    name: 'Doe',
    icon: 'doe',
    href: 'https://usedoe.tech',
    description:
      'A Mac app that explains whatever you highlight, in any app, with sources you can check.',
  },
  {
    name: 'Kondo',
    icon: 'kondo',
    href: 'https://kondo-site-woad.vercel.app',
    description:
      'An on-device Mac app that labels your Downloads, names screenshots, and surfaces the right file when a site asks to upload one.',
  },
  {
    name: 'Honeycomb',
    icon: 'honeycomb',
    href: 'https://github.com/nayeemrahman13/Honeycomb',
    description:
      'A transparent Mac overlay that reads your screen and paints interactive diagrams into the empty space.',
  },
  {
    name: 'Banger',
    icon: 'banger',
    href: 'https://github.com/nayeemrahman13/banger',
    description:
      'Turns music links texted by friends into playlist additions across Spotify and Apple Music.',
  },
  {
    name: 'Where’s Walk Club',
    icon: 'pin',
    href: 'https://wheres-walk-club.vercel.app',
    description: 'A live map so even the late ones can find walk club while it’s still going.',
  },
  {
    name: 'NBA Scores',
    icon: 'basketball',
    href: 'https://github.com/nayeemrahman13/nba-score-track-mac',
    description: 'A menu-bar app for live NBA scores and league leaders.',
  },
  {
    name: 'Voice IVR',
    icon: 'keypad',
    href: 'https://github.com/nayeemrahman13/voice-ivr',
    description: 'A phone menu that listens, picks the right scripted line, and never improvises.',
  },
];

export const photos = [
  {
    place: 'Japan',
    src: '/photos/japan-teahouse.jpg',
    alt: 'Sunlit Japanese teahouse framed through wooden lattice window panes',
    description: 'Fifteen days in Tokyo, Hakone, Kyoto, and Osaka.',
  },
  {
    place: 'Lake Tahoe',
    src: '/photos/tahoe-highway.jpg',
    alt: 'Curving mountain highway overlooking the deep blue water of Lake Tahoe',
    description: 'Tall pines, curving lakeside roads, and days at a snail’s pace.',
  },
  {
    place: 'Acadia',
    src: '/photos/acadia-coast.jpg',
    alt: 'Granite sea cliffs looking out over pine-covered islands in Acadia National Park',
    description: 'We abandoned the car. The week was still a good one.',
  },
  {
    place: 'New York',
    src: '/photos/nyc-chrysler.jpg',
    alt: 'Rainbow and golden reflection framing the Chrysler Building after rain in Midtown',
    description: 'Rain clearing over 42nd Street, light caught between the towers.',
  },
  {
    place: 'New Orleans',
    src: '/photos/nola-rain.jpg',
    alt: 'Rain-slicked cobblestones and ironwork balconies along a French Quarter street',
    description: 'Wet cobblestones and quiet iron balconies in the French Quarter.',
  },
  {
    place: 'Oaxaca',
    src: '/photos/oaxaca-hills.jpg',
    alt: 'Straw hat overlooking the green mountain ridges around Hierve el Agua in Oaxaca',
    description: 'Hierve el Agua and mountain ridges stretching across the valley.',
  },
];

export const deskFrames = [
  {
    id: 'osaka',
    src: '/photos/japan-castle.jpg',
    alt: 'Osaka Castle rising above its stone walls in golden afternoon light',
    caption: 'Osaka ’25',
    anchor: { left: '5%', top: '5%' },
    angle: -5.5,
  },
  {
    id: 'nyc',
    src: '/photos/nyc-chrysler.jpg',
    alt: 'Rainbow beside the Chrysler Building reflected in a Midtown glass facade',
    caption: '42nd St ’21',
    anchor: { left: '9.5%', top: '50%' },
    centeredY: true,
    angle: 3.5,
  },
  {
    id: 'noguchi',
    src: '/photos/noguchi-totems.jpg',
    alt: 'Stacked ceramic totems lit by diagonal window light at the Noguchi Museum',
    caption: 'Noguchi ’21',
    anchor: { left: '5%', bottom: '5%' },
    angle: -2.5,
  },
  {
    id: 'tahoe',
    src: '/photos/tahoe-highway.jpg',
    alt: 'Coastal highway above Lake Tahoe framed by pine trees',
    caption: 'Lake Tahoe ’23',
    anchor: { right: '5%', top: '5%' },
    angle: 4.5,
  },
  {
    id: 'nola',
    src: '/photos/nola-rain.jpg',
    alt: 'Rain-slicked street and wrought-iron balconies in New Orleans',
    caption: 'New Orleans ’23',
    anchor: { right: '9.5%', top: '50%' },
    centeredY: true,
    angle: -4,
  },
  {
    id: 'mendocino',
    src: '/photos/mendocino.jpg',
    alt: 'Standing on grassy coastal cliffs overlooking the Pacific Ocean in Mendocino',
    caption: 'Mendocino ’25',
    anchor: { right: '5%', bottom: '5%' },
    angle: 3,
  },
];
