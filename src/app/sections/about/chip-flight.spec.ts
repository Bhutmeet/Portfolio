import { chipGeometry, chipTransform } from './chip-flight';

describe('chip flight', () => {
  const geo = { dx: 100, dy: -400, end: 800 };

  it('rests in the slot without geometry', () => {
    expect(chipTransform(null, 0, -9, -6)).toBe('rotate(-6deg)');
  });

  it('starts at the hero anchor', () => {
    expect(chipTransform(geo, 0, -9, -6)).toBe(
      'translate(100.0px, -400.0px) rotate(-9.00deg) scale(0.940)',
    );
  });

  it('is halfway at half the scroll distance', () => {
    expect(chipTransform(geo, 400, -9, -6)).toBe(
      'translate(50.0px, -200.0px) rotate(-7.50deg) scale(0.970)',
    );
  });

  it('lands in the slot at the end and stays there', () => {
    const landed = 'translate(0.0px, 0.0px) rotate(-6.00deg) scale(1.000)';
    expect(chipTransform(geo, 800, -9, -6)).toBe(landed);
    expect(chipTransform(geo, 5000, -9, -6)).toBe(landed);
  });

  it('measures from the slot to the anchor', () => {
    const g = chipGeometry({ left: 120, top: 200 }, { left: 900, top: 700 }, 0, 1000, 2250);
    expect(g).toEqual({ dx: -780, dy: -500, end: 1000 });
  });

  it('corrects for a pinned section that is already stuck', () => {
    // Scrolled 300px past the section top: the slot is 300px lower than during the flight
    const g = chipGeometry({ left: 0, top: -1100 }, { left: 0, top: 100 }, 1300, 1000, 2250);
    expect(g.dy).toBe(-900);
  });

  it('needs no correction when the section does not pin', () => {
    // Phones: the slot scrolls with the page, so its distance to the anchor never changes
    const g = chipGeometry({ left: 0, top: -1100 }, { left: 0, top: -200 }, 1300, 1000, 0);
    expect(g.dy).toBe(-900);
  });

  it('never flies over less than 200px of scroll', () => {
    expect(chipGeometry({ left: 0, top: 0 }, { left: 0, top: 0 }, 0, 50, 0).end).toBe(200);
  });
});
