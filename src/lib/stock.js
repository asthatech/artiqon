/* Free placeholder photos from Pexels (https://www.pexels.com/license/ – free to use).
   Replace them later from /admin (upload your own photos) or by editing the IDs here. */
export const px = (id, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const STOCK = {
  bouquet: [4331696, 30399680, 30399676, 38323759, 4571584, 30280725, 17588254, 33791891],
  bouquetLetter: [7473645, 30399676, 4331696, 23331187],
  letter: [10834122, 10834124, 10866615, 21928738, 35241517, 5425648],
  crochet: [20269075, 19558765, 40184394, 39412616, 40668463],
  resin: [11591469, 6858596, 11844131, 11591470, 1261182],
  popArt: [6732363, 4442088, 22690822, 3817572, 36764929, 15870651],
  sketch: [7592171, 7171387, 10474364, 12453596, 4649282],
  artist: [36764929, 4442088, 22690822],
};

export const pics = (group, n = 3, start = 0, w = 800) =>
  Array.from({ length: n }, (_, i) => px(STOCK[group][(start + i) % STOCK[group].length], w));
