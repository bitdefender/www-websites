/**
 * The YouTube tracker counts a play it attached too late to see: a video that
 * autoplays (a modal opened by a click) is already playing when the iframe API
 * attaches, so no state change ever reports it.
 */
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

vi.mock('@repobit/dex-data-layer', () => ({ AdobeDataLayerService: { push: vi.fn() } }));

const { AdobeDataLayerService } = await import('@repobit/dex-data-layer');
const { default: YouTubeTracker } = await import('../../scripts/utils/youtube-tracker.js');

const PLAYING = 1;
const PAUSED = 2;
let state;
let events;

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(AdobeDataLayerService.push).mockClear();
  window.YT = {
    PlayerState: { PLAYING, PAUSED, ENDED: 0 },
    Player: class {
      constructor(id, options) {
        events = options.events;
        this.getPlayerState = () => state;
        this.getVideoData = () => ({ title: 'The film', video_id: 'abc123' });
        this.getDuration = () => 120;
        this.getCurrentTime = () => 0;
      }
    },
  };
  document.body.innerHTML = '<div id="modal"><iframe id="yt-1" src="https://www.youtube.com/embed/abc123?enablejsapi=1"></iframe></div>';
});

afterEach(() => {
  vi.useRealTimers();
  delete window.YT;
});

async function attach() {
  const url = new URL('https://www.youtube.com/watch?v=abc123');
  new YouTubeTracker(document.getElementById('modal'), url.href, url, 'yt-1').initialize();
  await vi.advanceTimersByTimeAsync(500);
}

describe('YouTubeTracker', () => {
  it('sends youtube.play, with the title and duration, for a video already playing when it attaches', async () => {
    state = PLAYING;
    await attach();
    events.onReady();
    expect(AdobeDataLayerService.push).toHaveBeenCalledWith({
      event: 'youtube.play',
      video: {
        title: 'The film', id: 'abc123', playhead: 0, duration: 120, milestone: 0,
      },
    });
    events.onStateChange({ data: PAUSED });
  });

  it('sends nothing on ready for a video that is not playing', async () => {
    state = PAUSED;
    await attach();
    events.onReady();
    expect(AdobeDataLayerService.push).not.toHaveBeenCalled();
  });
});
