// Run with Playwright and Chromium after building the two targets.
const { chromium } = require('playwright')
const path = require('node:path')
const { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict')
const root = require('../tools/test-build.cjs')
const server = require('../tools/server.cjs')(root)
async function smoke() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
  })
  const errors = []
  const page = async (w = 390, h = 844) => {
    const p = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true })
    p.setDefaultTimeout(18000)
    p.on('pageerror', (e) => errors.push(e.message))
    return p
  }
  const screen = async (p, name) => {
    if (process.env.QA_DIR) {
      await p.waitForTimeout(420)
      await p.screenshot({ path: path.join(process.env.QA_DIR, name + '.png') })
    }
  }
  const ready = (p) => p.waitForSelector('#waitScreen[hidden]', { state: 'attached' })
  try {
    const p = await page()
    let release
    const gate = new Promise((r) => (release = r))
    await p.route('**/hero.webp', async (r) => {
      await gate
      await r.continue()
    })
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    await p.waitForFunction(
      () => Number(document.getElementById('waitBar').getAttribute('aria-valuenow')) >= 85
    )
    await p.waitForTimeout(1450)
    assert.ok(await p.isVisible('#waitScreen'))
    assert.ok(await p.evaluate(() => document.querySelector('#postcard').naturalWidth > 0))
    await p.click('#flipArt')
    release()
    await p.waitForSelector('#enterGame:visible')
    assert.equal(await p.innerText('#loadPercent'), '100%')
    assert.ok(
      await p.evaluate(() =>
        [illustration, coast, ...Object.values(battleAtlas)].every((x) => x.naturalWidth)
      )
    )
    await p.click('#enterGame')
    await ready(p)
    assert.ok(await p.evaluate(() => face.getImageData(510, 340, 1, 1).data[3] > 0))
    console.log('✓ Delayed portrait kept loader visible, manual cards held, portrait painted before entry')
    await p.click('#artwork')
    await p.click('#sheetbtn')
    assert.deepEqual(
      await p.locator('.pose-book canvas').evaluateAll((cs) => cs.map((cv) => cv.height / 24)),
      [24, 16, 4]
    )
    assert.ok(
      await p.evaluate(() =>
        [...document.querySelectorAll('.pose-book canvas')].every((cv) =>
          cv
            .getContext('2d')
            .getImageData(0, 0, 96, 96)
            .data.some((v) => v)
        )
      )
    )
    await screen(p, 'new-atlas')
    await p.click('#dismiss')
    await p.click('#compareActors')
    assert.equal(await p.locator('[data-sample]').count(), 4)
    await p.click('[data-mode="1"]')
    await p.click('#nextPose')
    assert.ok(await p.evaluate(() => reviewState.still !== null && reviewState.index === 1))
    await screen(p, 'comparison')
    const compare = () =>
      p.evaluate(() => [...document.querySelectorAll('[data-sample]')].map((el) => el.toDataURL()))
    const before = await compare()
    const still = await p.evaluate(() => reviewState.still)
    await p.click('#backupSprite')
    await p.waitForSelector('#backupSprite[aria-pressed=true]')
    const archived = await compare()
    for (let i = 0; i < 4; i++) assert.equal(archived[i] === before[i], i !== 1)
    assert.equal(await p.evaluate(() => reviewState.still), still)
    await screen(p, 'archived')
    await p.click('#currentSprite')
    assert.deepEqual(await compare(), before)
    console.log('✓ Switching versions changes only Jiatong and keeps the paused frame')

    await p.click('#previousPose')
    await p.click('#freezePose')
    await p.click('[data-mode="4"]')
    const clips = await p.evaluate(() => {
      reviewState.still = 5
      paintActorReview()
      return supports.map((d, k) => {
        const frames = Array.from({ length: CAST_CELS }, (_, i) => castCell(k, i).toDataURL())
        const actual = document.querySelector('[data-sample="' + k + '"]')
        const inGame = pixelCanvas(128, 128)
        hero(inGame.getContext('2d'), 64, 112, 0, 'cast', 5.5 / 12, k, 96)
        return [
          new Set(frames).size,
          actual.toDataURL() === frames[5],
          inGame.toDataURL() === frames[5],
          actual.nextElementSibling.textContent.includes(d.name),
        ]
      })
    })
    assert.ok(
      clips.every(([distinct, preview, game, name]) => distinct >= 10 && preview && game && name),
      JSON.stringify(clips)
    )
    await p.click('#nextPose')
    assert.equal(await p.evaluate(() => reviewState.still), 6)
    await p.click('#dismiss')
    console.log('✓ All four spell tracks agree with combat and single-frame inspection')
    assert.equal(await p.locator('[data-time]').count(), 10)
    await p.click('[data-time="4"]')
    await p.click('[data-action="4"]')
    await p.waitForFunction(() => stageIndex === 4 && onlyScenery)
    await p.click('#openstage')
    await p.waitForFunction(
      () =>
        document.querySelector('.cleanstage').getContext('2d').getImageData(80, 200, 1, 1).data[3] === 255
    )
    await p.click('#dismiss')
    await p.click('[data-action="2"]')
    await p.click('#openstage')
    await screen(p, 'forest')
    await p.click('#dismiss')
    await p.click('[data-action="5"]')
    assert.ok(await p.evaluate(() => artAction === 5 && stageIndex === 4 && chapters[4].waves.at(-1) === 6))
    await p.click('#closebook')
    await p.click('#sar-open')
    await p.waitForSelector('#sar-dialog[open]')
    await p.click('#sar-close')
    console.log('✓ Stage previews, scenery only, magnified forest with cast poses, card preview')
    await p.click('#begin')
    await p.click('#skip')
    assert.equal(await p.locator('.team-card.chosen').count(), 3)
    await p.click('[data-select="3"]')
    assert.equal(await p.locator('.team-card.chosen').count(), 3)
    await p.click('[data-select="2"]')
    await p.click('[data-select="3"]')
    await p.click('[data-leader="3"]')
    assert.match(await p.innerText('.team-cards'), /嘉潼/)
    await p.click('#depart')
    assert.equal(await p.evaluate(() => s.leader), 3)
    assert.equal(
      await p
        .locator('#slots button')
        .allTextContents()
        .then((v) => v.join('')),
      ''
    )
    assert.equal(await p.locator('#shopbtn').count(), 0)
    await p.click('[data-slot="0"]')
    await p.click('#pausebtn')
    const age = await p.evaluate(() => s.age)
    await p.waitForTimeout(200)
    assert.equal(await p.evaluate(() => s.age), age)
    await p.click('[data-do=resume]')
    await p.evaluate(() => {
      for (let i = 0; i < 4500 && s.mode === 'play'; i++) {
        tick(s, 0.05)
        if (i % 16 === 0) autoPlay(s)
      }
      if (s.mode === 'reward') gameModal(s.mode)
    })
    await p.waitForSelector('.outcome')
    const snapshot = await p.evaluate(() => [s.age, s.party.map((a) => a.hp), s.kills, P.earned, P.level])
    await p.waitForTimeout(1150)
    await p.keyboard.press('1')
    await p.keyboard.press('Escape')
    assert.deepEqual(
      await p.evaluate(() => [s.age, s.party.map((a) => a.hp), s.kills, P.earned, P.level]),
      snapshot
    )
    assert.equal(await p.locator('.outcomeActions button').count(), 2)
    assert.ok(await p.isVisible('.outcome'))
    assert.equal(await p.locator('#townCanvas').count(), 0)
    await screen(p, 'victory')
    await p.click('[data-do=backTown]')
    await p.waitForSelector('#townCanvas')
    assert.ok(await p.isHidden('#townShop'))
    assert.equal(await p.evaluate(() => selectedLevel), 1)
    const street = await p.locator('#townCanvas').boundingBox()
    await p.touchscreen.tap(street.x + street.width * 0.5, street.y + street.height * 0.59)
    await p.waitForSelector('[data-train="3"]')
    await p.click('#shopClose')
    assert.deepEqual(await p.evaluate(() => townPeople.map((m) => m.k)), [1, 0, 3])
    assert.ok(
      await p.evaluate(
        () =>
          document.getElementById('townHint').getBoundingClientRect().bottom <
          document.querySelector('.pin[data-service=skills]').getBoundingClientRect().top
      )
    )
    await screen(p, 'return')
    const initial = await p.evaluate(() => townCamera)
    const residents = await p.evaluate(() => ({
      x: townPeople.map((p) => p.x),
      homes: townPeople.map((p) => p.home),
      at: clock,
    }))
    await p.click('#townRight')
    await p.waitForFunction((x) => townCamera > x + 10, initial)
    await p.waitForFunction((x) => townCamera > x + 61, initial)
    assert.ok(
      await p.evaluate(
        (r) =>
          townPeople.every(
            (p, i) => p.home === r.homes[i] && Math.abs(p.x - r.x[i]) <= (clock - r.at) * 4.6 + 0.7
          ),
        residents
      )
    )
    await p.waitForSelector('#findParty:visible')
    await screen(p, 'no-follow')
    const rect = await p.locator('#townCanvas').boundingBox()
    await p.mouse.move(rect.width * 0.31, rect.y + 100)
    await p.mouse.down()
    await p.mouse.move(rect.width * 0.75, rect.y + 100, { steps: 8 })
    await p.mouse.up()
    const drag = await p.evaluate(() => townCamera)
    assert.ok(drag < initial + 72)
    await p.keyboard.press('ArrowLeft')
    await p.waitForFunction((x) => townCamera < x - 10, drag)
    await p.waitForFunction(() => Math.abs(townCamera - townGoal) < 0.2)
    const spot = await p.evaluate(() => {
      const cv = document.querySelector('#townCanvas'),
        r = cv.getBoundingClientRect(),
        v = measureTown(cv)
      return [r.x + (v.w / 2 + townPeople[0].x - townCamera) * v.scale, r.y + r.height - 14 * v.scale]
    })
    await p.touchscreen.tap(...spot)
    assert.ok(await p.evaluate(() => townPeople[0].mood !== 0))
    await p.click('#townRight')
    await p.waitForSelector('#findParty:visible')
    await p.click('#findParty')
    await p.waitForFunction(() => Math.abs(townCamera - townPeople.find((p) => p.k === P.leader).x) < 4)
    await p.click('#townDepart')
    await p.waitForFunction(() => rally && townPeople.some((p) => p.moving))
    await p.waitForFunction(() => rally && rally.celebrated && townPeople.every((p) => p.reached))
    assert.ok(
      await p.evaluate(
        () =>
          townPeople[0].x > townPeople[1].x &&
          townPeople[1].x > townPeople[2].x &&
          townPeople[2].k === P.leader
      )
    )
    await p.waitForSelector('#formationPanel')
    await p.click('#toTown')
    await p.waitForSelector('#townCanvas')
    console.log(
      '✓ Prologue, lineup cap, new captain, blocks, pause, five live waves, outcome hold, return, independent walking, tracking and rally'
    )
    await p.click('.goShop[data-service=market]')
    await p.click('#buyMaterial')
    await p.click('#buyMaterial')
    assert.equal(await p.evaluate(() => P.materials), 2)
    await p.click('[data-visit=skills]')
    await p.click('[data-train="3"]')
    assert.equal(await p.evaluate(() => P.skills[3]), 1)
    await p.click('[data-upgrade=pow]')
    assert.deepEqual(await p.evaluate(() => [P.up.pow, P.materials]), [1, 0])
    await p.click('#shopClose')
    await p.click('.goShop[data-service=bestiary]')
    assert.equal(await p.locator('[data-enemy]').count(), 30)
    await p.click('[data-enemy="29"]')
    assert.match(await p.innerText('.beastNote'), /星雨领航员/)
    await screen(p, 'library')
    await p.click('#shopClose')
    await p.reload()
    await ready(p)
    await p.click('#quick')
    assert.equal(await p.getAttribute('[data-leader="3"]', 'aria-pressed'), 'true')
    assert.equal(await p.getAttribute('[data-stage="1"]', 'aria-pressed'), 'true')
    await p.click('#depart')
    assert.ok(await p.evaluate(() => s.power[1] === 1.12 && s.power[3] === 1.12 * 1.08 && s.index === 1))
    const lose = () =>
      p.evaluate(() => {
        while (standing(s).length > 1) allyHit(s, { type: 0, attack: 1e6 })
        s.party[s.leader].hp = 1
        s.party[s.leader].shield = 0
        s.foes[0].x = s.distance + ENGAGE_X
        s.foes[0].next = 0
      })
    await lose()
    await p.waitForSelector('.retreat')
    await p.click('[data-do=continue]')
    assert.ok(
      await p.evaluate(
        () =>
          s.index === 1 && s.mode === 'play' && standing(s).every((a) => a.hp === a.max) && s.leader === 3
      )
    )
    await p.evaluate(() => {
      for (let i = 0; i < 4500 && s.mode === 'play'; i++) {
        tick(s, 0.05)
        if (i % 16 === 0) autoPlay(s)
      }
      if (s.mode !== 'play') gameModal(s.mode)
    })
    await p.waitForSelector('.outcome')
    assert.equal(await p.evaluate(() => s.mode), 'reward')
    await p.click('[data-do=continue]')
    assert.ok(await p.evaluate(() => s.index === 2 && s.mode === 'play' && s.leader === 3 && P.level === 2))
    await lose()
    await p.waitForSelector('.retreat')
    await p.click('[data-do=backTown]')
    await p.waitForSelector('#townCanvas')
    assert.ok(await p.isHidden('#townShop'))
    assert.equal(await p.evaluate(() => P.level), 2)
    await p.close()
    console.log('✓ Material purchase, workshop upgrade, bestiary, reload, next stage, defeat recovery')
    const err = await page(900, 600)
    await err.route('**/map.webp', (route) => route.abort(), { times: 1 })
    await err.goto(url)
    await err.waitForSelector('#loadRetry:visible')
    assert.ok(await err.isVisible('#waitScreen'))
    await err.click('#loadRetry')
    await ready(err)
    assert.equal(await err.innerText('#loadPercent'), '100%')
    await err.close()
    console.log('✓ Interrupted scene download, retry and recovery')
    const offline = await page(1280, 740)
    const requests = []
    offline.on('request', (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url())
    })
    await offline.context().setOffline(true)
    await offline.goto(pathToFileURL(path.join(root, 'game.html')).href)
    await ready(offline)
    await offline.click('#artwork')
    await offline.click('#compareActors')
    await offline.click('#backupSprite')
    await offline.waitForSelector('#backupSprite[aria-pressed=true]')
    for (const mode of [0, 1, 2, 3, 4, 5]) {
      await offline.click('[data-mode="' + mode + '"]')
      assert.ok(
        await offline.evaluate(() =>
          document
            .querySelector('[data-sample="1"]')
            .getContext('2d')
            .getImageData(0, 0, 96, 96)
            .data.some((v) => v)
        )
      )
    }
    await offline.click('#dismiss')
    await offline.click('#compareActors')
    assert.equal(await offline.getAttribute('#currentSprite', 'aria-pressed'), 'true')
    await offline.click('#dismiss')
    await offline.click('#closebook')
    await offline.click('#enterTown')
    await screen(offline, 'street')
    await offline.click('#gallery')
    await offline.click('#flipArt')
    await offline.click('#enterGame')
    await ready(offline)
    assert.ok(await offline.isVisible('#townCanvas'))
    await offline.click('.pin[data-service=skills]')
    await offline.click('#shopClose')
    await offline.click('#townDepart')
    await offline.waitForSelector('#formationPanel')
    await offline.evaluate(() => {
      P.far = 9
      renderFormation()
    })
    await offline.click('[data-stage="9"]')
    await offline.click('#depart')
    await offline.evaluate(() => {
      s.foes = []
      s.spawned = 9
      spawn(s)
      drawBoard()
      for (let i = 0; i < 40; i++) tick(s, 0.05)
      drawBoard()
      paused = true
    })
    assert.equal(await offline.evaluate(() => living(s).length), 6)
    for (const [width, height] of [
      [1280, 740],
      [390, 844],
      [844, 390],
      [320, 568],
      [412, 915],
      [768, 1024],
      [568, 320],
      [360, 780],
      [667, 375],
    ]) {
      await offline.setViewportSize({ width, height })
      await offline.evaluate(() => drawBoard())
      await screen(offline, 'battle-' + width)
      const info = await offline.evaluate(() => {
        const r = (q) => document.querySelector(q).getBoundingClientRect()
        return {
          fits:
            r('#slots').bottom <= innerHeight &&
            r('#slots').right <= innerWidth &&
            r('#slots').height > 20 &&
            r('#party').top >= r('#battle').top - 0.1 &&
            r('#battle').bottom >= r('#slots').bottom - 0.1 &&
            r('#party').bottom < r('#slots').top &&
            [
              ...document.querySelectorAll(
                '.battle-head,#party .member,#party .face,.support,#pausebtn,#enemyinfo,#fxtext,#slots button,#slots .slotempty'
              ),
            ].every((el) => {
              const style = getComputedStyle(el)
              return style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.backgroundImage === 'none'
            }) &&
            [...document.querySelectorAll('#party .unit-state')].every(
              (el) => el.scrollWidth <= el.clientWidth + 1
            ) &&
            !document.querySelector('.support button:not([data-block]):not(.block-ghost)'),
          field: r('#battle').height,
          party: r('#party').width,
          slot: r('#slots button').width,
        }
      })
      assert.ok(
        info.fits && info.field > 116 && info.party > 120 && info.slot >= 30,
        JSON.stringify({ width, ...info })
      )
    }
    await offline.evaluate(() => {
      paused = false
      for (const e of living(s)) hurtEnemy(s, 1e6, 'basic', s.leader, e)
      for (let i = 0; i < 24; i++) tick(s, 0.05)
      gameModal(s.mode)
    })
    await offline.waitForSelector('.outcome')
    assert.ok(await offline.evaluate(() => s.mode === 'win' && P.canLoop && P.loop === 0))
    await offline.setViewportSize({ width: 568, height: 320 })
    await screen(offline, 'final')
    assert.ok(
      await offline.evaluate(() =>
        Array.from(document.querySelectorAll('.outcomeActions button')).every(
          (b) => b.getBoundingClientRect().bottom <= innerHeight
        )
      )
    )
    await offline.click('[data-do=continue]')
    assert.ok(await offline.evaluate(() => s.index === 9 && P.loop === 0 && P.canLoop && s.mode === 'play'))
    assert.deepEqual(requests, [])
    await offline.close()
    console.log(
      '✓ Offline single file, building pin, six live enemies, nine screen sizes, no external requests'
    )
    // Trace taps on the actual preview, not just the card controls.
    const form = await page()
    await form.goto(url)
    await ready(form)
    await form.click('#quick')
    const previewOrder = () =>
      form.locator('[data-remove]').evaluateAll((all) => all.map((el) => +el.dataset.remove))
    const foes = () =>
      form.locator('#lineupPreview [data-foe]').evaluateAll((all) => all.map((el) => +el.dataset.foe))
    assert.deepEqual(await previewOrder(), [2, 0, 1])
    assert.deepEqual(await foes(), [0, 1, 2])
    assert.equal(await form.locator('#depart').innerText(), '开始战斗')
    assert.ok(await form.locator('[data-stage="1"]').isDisabled())
    for (const [width, height] of [
      [320, 568],
      [360, 740],
      [390, 844],
      [430, 932],
      [568, 320],
      [667, 375],
      [844, 390],
      [768, 1024],
      [1280, 740],
    ]) {
      await form.setViewportSize({ width, height })
      const f = await form.evaluate(() => {
        const r = (q) => document.querySelector(q).getBoundingClientRect()
        const rects = Array.from(document.querySelectorAll('#lineupPreview canvas:not(#duelSky)'), (cv) =>
          cv.getBoundingClientRect()
        )
        const bottom = r('#lineupPreview').bottom,
          start = r('#depart'),
          cards = r('.team-cards')
        return {
          bounds:
            document.querySelector('#formationPanel').scrollWidth <= innerWidth &&
            cards.bottom <= innerHeight + 0.5,
          order: rects.every(
            (v, i) =>
              v.width > 26 &&
              (!i || rects[i - 1].right <= v.left + 0.01) &&
              Math.abs(v.bottom - rects[0].bottom) < 0.5
          ),
          sides: rects[2].right <= innerWidth / 2 && rects[3].left >= innerWidth / 2,
          below: bottom <= start.top && start.top - bottom <= 16 && start.bottom < cards.top,
          drawn: Array.from(document.querySelectorAll('#lineupPreview canvas')).every((cv) =>
            cv
              .getContext('2d')
              .getImageData(0, 0, cv.width, cv.height)
              .data.some((v) => v)
          ),
        }
      })
      assert.ok(Object.values(f).every(Boolean), JSON.stringify({ width, height, ...f }))
    }
    await form.setViewportSize({ width: 390, height: 844 })
    await form.tap('[data-ally="0"]')
    assert.deepEqual(await previewOrder(), [2, 1])
    assert.equal(await form.locator('[data-select="0"]').getAttribute('aria-pressed'), 'false')
    await form.tap('[data-ally="1"]')
    assert.equal(await form.evaluate(() => P.leader), 2)
    await form.tap('[data-ally="2"]')
    assert.deepEqual(await previewOrder(), [])
    assert.ok(await form.locator('#depart').isDisabled())
    assert.equal(await form.locator('.team-card.chosen').count(), 0)
    await form.tap('[data-preview="3"]')
    assert.deepEqual(await previewOrder(), [3])
    assert.ok(await form.locator('#depart').isEnabled())
    await form.tap('[data-select="1"]')
    await form.tap('[data-select="0"]')
    await form.tap('[data-leader="1"]')
    assert.deepEqual(await previewOrder(), [0, 1, 3])
    assert.equal(await form.locator('[data-position="1"]').getAttribute('data-remove'), '3')
    assert.equal(await form.locator('[data-position="2"] .leadMark').count(), 1)
    await form.evaluate(() => {
      P.far = 9
      renderFormation()
    })
    for (let level = 0; level < 10; level++) {
      await form.tap('[data-stage="' + level + '"]')
      assert.deepEqual(
        await foes(),
        [0, 1, 2].map((j) => 3 * level + j)
      )
      assert.deepEqual(await previewOrder(), [0, 1, 3])
    }
    await form.tap('[data-foe="28"]')
    assert.deepEqual(await previewOrder(), [0, 1, 3])
    await form.tap('#depart')
    assert.ok(await form.evaluate(() => s.index === 9 && s.leader === 1))
    assert.deepEqual(
      await form.evaluate(() =>
        s.party
          .filter((a) => a.active)
          .sort((a, b) => a.x - b.x)
          .map((a) => a.k)
      ),
      [0, 1, 3]
    )
    assert.deepEqual(
      await form.evaluate(() =>
        Array.from(document.querySelectorAll('#party [data-actor]'), (el) => +el.dataset.actor)
      ),
      [0, 1, 3]
    )
    await form.tap('#pausebtn')
    await form.tap('[data-do="retry"]')
    assert.deepEqual(await previewOrder(), [0, 1, 3])
    await form.tap('[data-ally="1"]')
    await form.reload()
    await ready(form)
    await form.tap('#quick')
    assert.deepEqual(await previewOrder(), [0, 3])
    assert.deepEqual(await foes(), [27, 28, 29])
    await form.close()
    console.log(
      '✓ Nine formation layouts, all ten enemy previews, tap removal, empty party, succession, saved order and live deployment'
    )
    const battle = await page()
    await battle.goto(url)
    await ready(battle)
    await battle.click('#enterTown')
    await battle.waitForFunction(() => !!streetPlate)
    assert.deepEqual(
      await battle.evaluate(() => {
        const probe = {}
        return [
          townBlur(probe, 0, 6, 0.03),
          townBlur(probe, 10, 6, 0.03),
          townBlur(probe, 10, 6, 0.03),
          townBlur(probe, -10, 6, 0.03),
        ]
      }),
      [0, 14, 0, -14]
    )
    await battle.click('#townRight')
    await battle.waitForFunction(() => !!streetExposure)
    await battle.click('#townHome')
    await battle.click('#quick')
    await battle.click('#depart')
    await battle.evaluate(() => {
      P.up.auto = 1
      s.party[2].hp = 30
      allyHit(s, { type: 1, attack: 1e5 })
      drawBoard()
    })
    assert.equal(await battle.locator('#party .down').getAttribute('data-actor'), '1')
    assert.equal(await battle.locator('#party .captain').getAttribute('data-actor'), '0')
    assert.equal(await battle.locator('#party [data-actor="2"] strong').textContent(), '30 / 420')
    await battle.tap('#pausebtn')
    await battle.tap('#autoblocks')
    assert.ok(await battle.evaluate(() => paused && s.autoEnabled))
    await battle.tap('#potion')
    assert.ok(
      await battle.evaluate(
        () => !paused && s.potions === 1 && s.party[2].hp === 214 && s.party[1].hp === 0
      )
    )
    await battle.waitForFunction(() => inRange(s))
    await battle.tap('#pausebtn')
    await battle.tap('#special')
    assert.ok(await battle.evaluate(() => !paused && s.cd > 0))
    await battle.tap('#pausebtn')
    await battle.tap('[data-do="help"]')
    assert.match(await battle.innerText('#layer'), /独立计算生命/)
    await battle.tap('[data-do="resume"]')
    await battle.close()
    console.log('✓ Street motion and rest, top KO and crown, pause support, personal potion and summon')
    const calm = await page(360, 780)
    await calm.emulateMedia({ reducedMotion: 'reduce' })
    await calm.goto(url)
    await ready(calm)
    await calm.click('#enterTown')
    const fixed = await calm.evaluate(() => townPeople.map((p) => p.x))
    await calm.click('#townRight')
    await calm.waitForTimeout(550)
    assert.equal(await calm.evaluate(() => !!streetExposure), false)
    assert.deepEqual(await calm.evaluate(() => townPeople.map((p) => p.x)), fixed)
    await calm.click('#townDepart')
    await calm.waitForSelector('#formationPanel')
    await calm.click('[data-select="0"]')
    await calm.click('[data-select="2"]')
    await calm.click('#toTown')
    await calm.click('#townDepart')
    await calm.waitForSelector('#formationPanel')
    await calm.click('#depart')
    assert.deepEqual(await calm.evaluate(() => s.team), [1])
    await calm.close()
    console.log('✓ Last stage replay, reduced motion, single-character assembly')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
smoke()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => server.close())
