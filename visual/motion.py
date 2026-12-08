"""Sample four movements in the live controller. Write a contact sheet to the given path."""

import base64, io, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

tracks = [
    ("Garagentor", [-8.62, 6.15], [-8.62, 1.3], 0, "garage", 0, -0.40, False),
    ("Terrassentür", [-1.03, 5.84], [-1.04, 2.65], 0, "lounge-slide", 0, -0.31, False),
    ("Poolrand", [12.82, 10.03], [1.55, 5.63], 0, None, 0, -0.27, True),
    ("Balkonverglasung", [1.49, 5.97], [7.63, 9.5], 1, None, 0.23, 0, False),
]
sheet = Image.new("RGB", (1120, 4 * 176), "#172b27")
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=[
            "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader",
            "--disable-dev-shm-usage",
        ],
    )
    page = browser.new_page(viewport={"width": 800, "height": 620})
    page.goto("http://127.0.0.1:3000")
    page.wait_for_function("document.getElementById('loading').hidden", timeout=120000)
    page.evaluate("""async()=>{
        const entry=[...document.scripts].find(s=>s.src && new URL(s.src).pathname.endsWith('/main.js'));
        window.a=(await import(entry.src)).app;a.renderer.setAnimationLoop(null);
    }""")
    for j, (name, point, look, level, door, dx, dz, night) in enumerate(tracks):
        page.evaluate(
            """s=>{
            if(s.door) {const p=a.api.part(s.door);p.update(0);p.target=0;}
            a.api.place(s);a.state.night=s.night;
            for(let i=0;i<60;i++)a.step(1/30);
        }""",
            dict(
                point=point,
                look=look,
                level=level,
                night=night,
                door=door,
                pitch=-0.39 if level else -0.09,
            ),
        )
        for i in range(4):
            encoded = page.evaluate(
                """([i,door,dx,dz])=>{
                if(i && door)a.api.part(door).target=1;
                if(i) {
                    for(let n=0;n<12;n++)a.step(1/30);
                    a.nav.move(a.state.player,dx,dz);
                    a.state.player.yaw+=.032;
                }
                const p=a.state.player;if(!a.nav.free(p.x,p.z,p.level))throw Error('Kamera im Hindernis');
                a.step(0);const r=a.renderer;r.setPixelRatio(1);r.setSize(560,315,false);
                a.camera.aspect=16/9;a.camera.updateProjectionMatrix();r.render(a.world.scene,a.camera);
                return r.domElement.toDataURL('image/jpeg',.91).split(',')[1];
            }""",
                [i, door, dx, dz],
            )
            im = Image.open(io.BytesIO(base64.b64decode(encoded)))
            sheet.paste(im.resize((280, 158)), (i * 280, j * 176 + 18))
        ImageDraw.Draw(sheet).text((4, j * 176 + 1), name, fill="white")
    browser.close()
sheet.save(sys.argv[1])
