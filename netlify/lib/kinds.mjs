// Shared lists. Keep in sync with the KINDS list in site/index.html.
export const KINDS = {
  ghost: { name: 'Ghost', group: 'ghosts' },
  apparition: { name: 'Shadow figure or apparition', group: 'ghosts' },
  poltergeist: { name: 'Poltergeist activity', group: 'ghosts' },
  ghoul: { name: 'Ghoul', group: 'creatures' },
  vampire: { name: 'Vampire', group: 'creatures' },
  werewolf: { name: 'Werewolf', group: 'creatures' },
  cryptid: { name: 'Unknown creature', group: 'creatures' },
  ufo_lights: { name: 'Strange lights in the sky', group: 'ufo' },
  ufo_craft: { name: 'UFO (craft)', group: 'ufo' },
  alien: { name: 'Alien encounter', group: 'ufo' },
  other: { name: 'Something unexplained', group: 'other' },
};

export const HAPPENINGS = [
  'Floated or hovered', 'Vanished suddenly', 'Strange sounds or voices', 'Cold spot',
  'Objects moved', 'Lights or electronics flickered', 'Followed me', 'Strange smell',
  'Dog refused to go near it',
];

export const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'Vanished'];

export const DIRECTION_WORDS = {
  N: 'north', NE: 'north-east', E: 'east', SE: 'south-east',
  S: 'south', SW: 'south-west', W: 'west', NW: 'north-west', Vanished: 'vanished on the spot',
};

// Wellington region, Kapiti to Turakirae. Sightings outside this box are rejected.
export const BOUNDS = { south: -41.65, north: -40.75, west: 174.35, east: 175.45 };
