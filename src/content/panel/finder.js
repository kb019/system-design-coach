// Going back to a checkpoint: jump straight to the passage if it is on the page, otherwise search
// for it. The cat reacts along the way.
(() => {
  const P = globalThis.CheckpointPanel;
  if (!P.once('finder')) return;
  const {$, isOwn} = P.dom;
  const anchors = globalThis.CheckpointAnchors;
  const {clamp} = anchors;
  const S = P.state;
  const roam = P.roam;

  let flashTimer;

  // Cancel whatever search or position hold is running, and send the cat home.
  P.stopJob = () => {
    S.job?.cancel();
    S.job = null;
    roam.end();
  };

  // Called when a checkpoint in the list is clicked.
  P.go = mark => {
    P.cancelPick();
    P.stopJob();
    P.hideOutline();
    const range = anchors.resolve(mark, S.live.get(mark.id));
    if (range) land(mark, range);
    else search(mark);
  };

  // The passage is on the page: put it where it was, highlight its box and let the cat celebrate.
  function land(mark, range) {
    S.live.set(mark.id, range);
    const target = clamp(
      mark.pos?.top ?? mark.viewportOffset ?? innerHeight * 0.3,
      24,
      Math.max(24, innerHeight - 80)
    );
    const flashUntil = Date.now() + 1600;
    clearTimeout(flashTimer);
    P.status('Back at “' + mark.label.slice(0, 40) + '”');
    S.job = anchors.hold(
      () => {
        const current = anchors.resolve(mark, S.live.get(mark.id));
        if (current) S.live.set(mark.id, current);
        return current;
      },
      target,
      {
        ignore: isOwn,
        onTick: current => {
          if (Date.now() < flashUntil) P.paint(P.boxRect(current));
          else P.hideOutline();
        },
        onDone: () => {
          S.job = null;
          flashTimer = setTimeout(P.hideOutline, Math.max(0, flashUntil - Date.now()));
        }
      }
    );
    // The cat runs to the passage and celebrates beside it, then heads back to the panel.
    roam.start();
    const box = P.boxRect(range);
    roam.to(
      clamp(box.left - roam.W - 16, 6, innerWidth - roam.W - 6),
      clamp(box.top - roam.H * 0.55, 6, innerHeight - roam.H - 6),
      'happy',
      1.12
    );
    P.say('Found it!');
    roam.walkHomeIn(2800);
  }

  // The passage is not on the page: send the cat to look for it.
  function search(mark) {
    P.status('Looking for it…', true);
    roam.start();
    P.say('On it! Sniffing around…');
    S.job = anchors.seek(mark, {
      ignore: isOwn,
      onStep: ({progress}) => {
        const spot = roam.lane(progress);
        roam.to(spot.x, spot.y, 'search', 1);
      },
      onWait: () => {
        P.say('Waiting for the page to load…');
        P.status('Still loading. Waiting for the passage to show up…', true);
      },
      onFound: range => {
        S.job = null;
        land(mark, range);
      },
      onGiveUp: () => {
        S.job = null;
        roam.sulk();
        P.say("Couldn't find it.");
        roam.walkHomeIn(3400);
        P.status('Could not find it. The text may have changed or been removed.');
      },
      onCancel: () => {
        S.job = null;
        roam.end();
        P.status('Stopped.');
      }
    });
  }

  $('#stop').addEventListener('click', () => {
    P.stopJob();
    P.status('Stopped.');
  });
})();
