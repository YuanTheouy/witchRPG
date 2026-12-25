// Optional browser regression. Requires Playwright and a local Chrome or Edge.
const path=require("node:path"),{pathToFileURL}=require("node:url"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||"chrome"});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
    page.setDefaultTimeout(3500);
    page.on("pageerror",e=>errors.push(e.message));
    const $=selector=>page.locator(selector);
    const b=cmd=>$('[data-do="'+cmd+'"]').first();
    const click=cmd=>b(cmd).click();
    const has=async(selector,pattern)=>assert.match(await $(selector).innerText(),pattern);
    const select=async(id,key)=>$("#"+id).selectOption(key);
    const see=async key=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,key+".png"),fullPage:true})};
    await page.goto(pathToFileURL(process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,"../index.html")).href);
    await see("preview");
    assert.equal(await $(".figure").count(),7);
    await click("step");await has(".logbody",/潮湿敌人 0\/3[\s\S]+没有破甲目标[\s\S]+魔力弹/);
    await click("step");await has(".logbody",/无法保留 1 点/);
    await click("step");await has(".logbody",/掩护/);
    await click("log:0");await click("replay:0");await has("#scene",/回看 #1/);assert.equal(await b("step").isDisabled(),true);await click("live");
    await click("retry");
    await click("options");await select("pauseBefore","witch");await $("#askBomb").check();await $("#autoHeal").check();await click("saveOptions");
    await click("start");await has(".msg",/魔女 即将行动/);
    await click("item:water");await click("use:water");await click("step");
    await has(".logbody",/连锁闪电[\s\S]+追射/);assert.equal(await b("item:water").isDisabled(),true);
    await see("logs");
    for(let i=0;i<4;i++)await click("step");
    await has(".msg",/沉默炸弹/);await click("accept");await has(".logbody",/被打断/);
    await click("item:potion");await click("use:potion:knight");await has(".logbody",/骑士 \+24/);
    await click("item:ether");await click("use:ether:knight");await has(".logbody",/RP \+1/);
    await click("retry");assert.equal(await b("item:water").isEnabled(),true);
    await click("options");await select("pauseBefore","");await $("#askBomb").uncheck();await click("saveOptions");
    await click("up:2");await click("up:1");await click("pipe");await click("step");await has(".logbody",/魔力弹/);
    await click("retry");await click("unit:traveler");await click("edit:new");await click("skill:chase");await select("cond","lightning");await click("apply");await has(".rule.warn",/需要弓类武器/);
    await click("gear");await select("weapon","bow");await select("charm","power");await has(".body",/基础伤害 16/);await click("equip");
    assert.equal(await $(".rule.warn").count(),0);
    await click("edit:0");await $("#threshold").fill("68");await select("reserve","1");await click("apply");await has(".rules",/68%/);
    await click("edit:0");await see("editor");await click("remove");
    await click("formation");await click("slot:1");await click("slot:2");await click("setFormation");
    await page.reload();await click("unit:traveler");await has(".sheet",/猎弓/);await has(".rules",/追射/);
    await click("guide");await click("sample:4");await click("step");await has(".logbody",/旅人 #1 追射/);
    await click("defaults");await click("unit:traveler");await has(".sheet",/猎弓/);
    await click("defaults");await click("confirmDefaults");await click("prepare");await $("#scout").check();await click("avoid");await has("#scene",/绕过哨关/);await click("start");
    await click("prepare");await $("#elite").check();await $("#pipe").check();await select("focus","b");await click("prep");
    await has("#scene",/精锐挑战/);await click("step");await has(".logbody",/本场集火/);
    await click("retry");await click("defaults");await click("confirmDefaults");
    await click("speed");await click("speed");await click("start");await click("start");await has("#scene",/暂停中/);await click("start");
    await page.getByText(/战斗胜利/).waitFor({timeout:14000});
    await has(".comparison",/19 次行动/);
    await click("start");await click("pipe");await click("start");
    await page.getByText(/战斗胜利/).waitFor({timeout:11000});
    await has(".comparison",/12 次行动[\s\S]*19 次行动/);await has(".diff",/第 1 次行动[\s\S]*魔力弹[\s\S]*连锁闪电/);await see("end");
    await click("start");
    for(const [width,height] of [[1280,720],[1024,768],[393,850],[360,740]]){
      await page.setViewportSize({width,height});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),"horizontal overflow at "+width);
      const collisions=await page.evaluate(()=>{
        const nodes=[...document.querySelectorAll(".figure")];
        return nodes.flatMap(v=>nodes.filter(u=>u!==v).flatMap(u=>{
          const a=v.querySelector(".namebox").getBoundingClientRect(),b=u.querySelector("img").getBoundingClientRect();
          return Math.min(a.right,b.right)-Math.max(a.left,b.left)>12 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2?[v.title+" hits "+u.title]:[];
        }));
      });
      assert.deepEqual(collisions,[]);
      if(width===1280||width===393)await see("size-"+width);
    }
    await click("guide");await click("sample:1");await click("start");await click("item:water");await click("use:water");await click("step");await has(".logbody",/追射/);
    assert.deepEqual(errors,[]);
    console.log("PASS "+process.env.BROWSER_CHANNEL+" / manual items, prompts, step, reactions, replay, rules, gear, formation, saves, samples, terrain, speed, pause, retries, comparison, responsive sizes");
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
