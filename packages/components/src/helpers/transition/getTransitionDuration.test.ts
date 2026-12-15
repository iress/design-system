import { getTransitionDuration } from './getTransitionDuration';

// Elements must be in the document: jsdom, like browsers, gives detached
// elements an empty computed style
const createElement = (transitionDuration: string) => {
  const element = document.createElement('div');
  element.style.transitionDuration = transitionDuration;
  document.body.appendChild(element);
  return element;
};

describe('getTransitionDuration', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('gets the transition from an element', () => {
    const element = createElement('0.5s');
    expect(getTransitionDuration(element)).toBe(500 * 0.8);
  });

  it('uses the multiplier', () => {
    const element = createElement('0.5s');
    expect(getTransitionDuration(element, 1.2)).toBe(500 * 1.2);
  });

  it('returns fallback if no element sent in', () => {
    expect(getTransitionDuration()).toBe(240);
  });

  it('returns fallback if the duration is 0', () => {
    const element = createElement('0s');
    expect(getTransitionDuration(element, 1.2)).toBe(240);
  });
});
