# Session 6: Graphics, Peripherals and Interface

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-6-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: GPU vs. CPU — Why Do We Need Massively Parallel Computing? 🎮

::: info 🧠 Perspective
In Session 1 we saw that the processor (CPU) is a genius of sequential execution: it fetches an instruction, decodes it, executes it, and moves on to the next one, billions of times per second. In Session 5 we saw how our code arrives, through compilers and virtual machines, right into this stream of instructions. But what happens when the task is not "one very complicated thing," but "the same simple thing, repeated millions of times, right now"? A Full HD screen has over **two million pixels**, and each one must be recalculated 60, 144, or even 240 times per second. For this job, the CPU needs a specialized partner: the **Graphics Processing Unit (GPU)**.
:::

### 1.1 Two Design Philosophies: A Few Geniuses vs. an Army of Workers

The CPU and GPU are built out of the same silicon transistors (Session 1), yet they are organized around completely different philosophies:

- **The CPU is optimized for low latency:** It has a small number of cores (typically between 4 and 24 in a personal computer), where each core is extraordinarily powerful. It features large Cache memory (Session 2), branch prediction, and out-of-order execution, and can execute any kind of code, no matter how intricate, with `if/else` decisions at every step. Its goal: **to finish a single task as fast as possible**.
- **The GPU is optimized for high throughput:** It has **thousands** of small, simple cores (a modern flagship graphics card, such as the NVIDIA GeForce RTX 4090, packs over 16,000 CUDA cores). Individually, each core is much slower and much more "naive" than a CPU core. The GPU's goal: **to finish as many simple tasks at the same time as possible**.
- **The SIMD / SIMT model:** GPUs execute the exact same instruction across an entire group of data simultaneously (**SIMD** — *Single Instruction, Multiple Data*, or NVIDIA's variant, **SIMT** — *Single Instruction, Multiple Threads*). An instruction like "multiply the color by 0.8 to darken it" is applied all at once to 32 or 64 different pixels.

![Fig. 1 — CPU vs. GPU Architecture](/images/sessions/it-made-easy/s6/fig01_cpu_vs_gpu.png)
<span class="image-caption">**Fig. 1** — CPU vs. GPU architecture: where the transistors go:</span>

- **CPU (left):** A few large cores, each with its own complex Control Unit and generous Cache. Many transistors are dedicated to "intelligence" (branch prediction, instruction reordering) rather than raw arithmetic.
- **GPU (right):** Thousands of small compute units grouped into blocks (*Streaming Multiprocessors* on NVIDIA, *Compute Units* on AMD). Each group shares a single control unit.
- **Memory:** The CPU uses system RAM (DDR5); the GPU has its own ultra-fast video memory (**VRAM**, such as GDDR6/GDDR7 or HBM), offering several times higher memory bandwidth.
- **Rule of thumb:** CPU = a few brilliant workers; GPU = an army of simple workers operating in perfect synchronization.

### 1.2 Why Graphics Loves Parallelism

Let's do some quick math. A Full HD screen has 1920 × 1080 = **2,073,600 pixels**. If a game or application runs at 60 frames per second, more than **124 million pixels per second** have to be calculated. At 4K resolution and 120 Hz, we reach nearly **one billion pixels per second**, each requiring dozens or hundreds of math operations (lighting, shadows, textures, transparency).

The good news: **the color of one pixel generally does not depend on the color of its neighboring pixel**. The pixel in the top-left corner can be calculated at the exact same time as the pixel in the bottom-right corner. Problems of this kind, which can be split into thousands of independent pieces, are known in computer science as **embarrassingly parallel**, and they are the ideal playground for a GPU.

![Fig. 2 — How the GPU Splits Work Across a Frame](/images/sessions/it-made-easy/s6/fig02_gpu_tiles.png)
<span class="image-caption">**Fig. 2** — How the GPU divides the computation of a frame across its cores:</span>

- **The frame (left):** The final 1920 × 1080 pixel image is split into small blocks (*tiles*).
- **Distribution:** Each tile is dispatched to a group of cores, which calculate the colors of all pixels inside it in parallel.
- **The CPU, by comparison:** Would have to iterate through more than two million pixels row by row, with only a handful of cores available.
- **The result:** What would take the CPU tens of milliseconds, the GPU finishes in just a few milliseconds, comfortably staying within the frame's time budget.

### 1.3 A Brief History: From Graphics Accelerators to Artificial Intelligence

- **1980s–1990s:** Early video cards merely "displayed" the image computed by the CPU. Then **3D accelerators** emerged (e.g., 3dfx Voodoo, 1996), taking over part of the calculations for 3D games.
- **1999 — The first "GPU":** NVIDIA launched the **GeForce 256** and marketed it as "the world's first GPU," because it also offloaded geometry and lighting calculations (*Transform & Lighting*) from the CPU.
- **2007 — The GPU becomes programmable for anything:** NVIDIA released **CUDA**, a platform allowing programmers to harness GPU cores not just for graphics, but for any parallel computation: scientific simulations, weather forecasting, and financial analysis.
- **2012 — The explosion of artificial intelligence:** The **AlexNet** neural network won the ImageNet image-recognition competition by a landslide. It had been trained on just **two consumer graphics cards** (NVIDIA GTX 580). From that moment on, the GPU became the engine of the AI revolution (we will return to this topic in Session 8). Training a neural network essentially boils down to billions of matrix multiplications — the exact workload the GPU was built for.

![Photo 1 — Modern Graphics Card](/images/sessions/it-made-easy/photos/s6_gpu_rtx.jpg)
<span class="image-caption">**Photo 1** — A modern graphics card (NVIDIA GeForce RTX 5060 Ti). Beneath the fans sit the GPU chip, housing thousands of cores, and the GDDR7 video memory; the card plugs into the motherboard via a PCIe slot (Session 2). Source: FreeMediaKid!, Wikimedia Commons, CC BY-SA 4.0 license.</span>

### 1.4 Integrated GPU vs. Dedicated GPU

- **Integrated GPU (iGPU):** Built onto the same chip die or package as the processor (e.g., Intel Iris Xe, AMD Radeon Graphics, the GPU inside Apple M-series chips). It shares part of the system's RAM, draws very little power, and is plenty capable for office work, web browsing, video playback, and light gaming.
- **Dedicated GPU (graphics card):** A separate card with its own chip, its own VRAM, and its own cooling system. It draws far more power (a flagship card can exceed 400 W), while delivering dozens of times more compute performance.
- **The GPU driver:** Like any peripheral (Session 4), a GPU requires a driver. Graphics card drivers are among the most complex pieces of software on a computer and are updated frequently, sometimes specifically tuned for a newly released game.

::: tip 💡 QualiAdept Analogy: "Math Professors and Stadium Card Stunts"
Imagine you need to display a giant, colorful message across a stadium's stands.

- **The CPU approach:** You hire **eight math professors**, the finest in the country. Each one can solve any problem, no matter how hard. Yet if you ask them to place colored cards onto the stadium's 50,000 seats one by one, they won't finish until tomorrow morning.
- **The GPU approach:** You hand each of the **50,000 spectators** a colored card and broadcast a single instruction simultaneously to everyone: "Hold up your card!" None of the spectators needs to be a math genius, yet within **one second** a crisp picture appears across the stands. Each spectator is a pixel, and the synchronized card stunt is a GPU.

However, if the task is "Calculate a rocket's trajectory to the Moon," those 50,000 spectators cannot help you — you need the professors. That is why a modern computer needs both.
:::

::: warning 🕵️ The Tester's Eye: Same Code, Different Images
For a tester, the GPU is a source of variation that many people overlook:

- **Visual Regression Testing:** Tools like Playwright (`toHaveScreenshot()`), Percy, or Applitools compare screenshots pixel by pixel. However, the exact same browser running on different GPUs or different driver versions can produce images with tiny color variations along text edges (*anti-aliasing*). The result: failing tests even though the application has no bug. The solution: configure a **tolerance threshold** (e.g., `maxDiffPixelRatio`) and always run visual tests in the exact same environment (typically a Docker container).
- **CI agents have no graphics card:** CI runners normally operate without a physical GPU, so the browser falls back to **software rendering** (the CPU emulates the GPU). Animations may run slower, and applications relying on WebGL (3D maps, complex charts) may behave differently than they do on your laptop.
- **Hardware acceleration:** Many visual bugs (black screens, flickering, blurry text) occur only when hardware acceleration is enabled or only with specific driver versions. A fundamental triage question whenever you receive such a report from a customer: "Which graphics card and driver version do you have?"
:::

::: info 🧪 Reflection Exercise
Open Google Chrome and type `chrome://gpu` into the address bar. You will see which graphics card your browser is using and which features are hardware-accelerated. Next, open Task Manager → the *Performance* tab and look for the *GPU* section. Play a YouTube video at maximum resolution. What happens to the GPU graph? What about the CPU graph?
:::

---

## Chapter 2: Anatomy of an On-Screen Image — Pixels, Framebuffer, and Refresh Rate 🖥️

::: info 🧠 Perspective
In Session 3 we learned that a digital image is a grid of pixels, and each pixel is described by three numbers: the amounts of Red, Green, and Blue (RGB). Yet an image saved on disk is just a file. How does it physically light up on your screen? Who remembers what needs to be shown, how often does the display refresh itself, and why does the picture occasionally look "torn" in half? Let's trace the final mile: from GPU memory all the way to the light entering your eyes.
:::

### 2.1 From Cathode Ray Tubes to OLED: How a Screen Produces Light

- **CRT (Cathode Ray Tube):** Early televisions and monitors used a glass vacuum tube in which an **electron beam** swept across the screen line by line, from top to bottom, making phosphor dots glow. That scanning motion, repeated dozens of times per second, gave birth to the concept of **refresh rate**, which still applies today.
- **LCD (Liquid Crystal Display):** Behind the panel sits a permanent white light source (*backlight*, nowadays usually LEDs). In front of it, millions of **liquid crystals** twist under an electric voltage and let more or less light pass through, acting like microscopic blinds. Color filters turn that white light into red, green, and blue.
- **OLED (Organic LED):** Every subpixel generates **its own** light. When a pixel needs to be black, it simply turns off completely. That is what gives modern smartphone OLED displays their "infinite" contrast and true blacks.

![Photo 2 — Vladimir Zworykin and the Cathode Ray Tube](/images/sessions/it-made-easy/photos/s6_zworykin_crt.jpg)
<span class="image-caption">**Photo 2** — Engineer Vladimir Zworykin demonstrating his new cathode ray tube (kinescope) for television reception in 1929. That same principle of an electron beam scanning the screen line by line dominated computer monitors for more than 70 years. Source: The New York Times, 1929, Wikimedia Commons, public domain.</span>

### 2.2 Pixels and Subpixels

If you examine a screen through a magnifying glass, you will discover that a "pixel" is not a single colored dot, but a cluster of **three subpixels**: one red, one green, and one blue.

- **Additive color mixing:** Because subpixels are too tiny for our eyes to tell apart, our visual system blends them into a single perceived color. Red + Green at full brightness = yellow. All three at full brightness = white.
- **Color depth:** Typically, each subpixel receives an **8-bit** value (from 0 to 255 — recall Session 3). 3 subpixels × 8 bits = **24 bits** per pixel, yielding 2<sup>24</sup> = **16,777,216 possible colors**. HDR displays use 10 bits per channel, unlocking over a billion colors.
- **Pixel density (PPI — Pixels Per Inch):** Packing the same number of pixels onto a smaller physical screen produces a sharper image. A 24-inch Full HD monitor has roughly 92 PPI, whereas a modern smartphone often exceeds 400 PPI.

![Photo 3 — Subpixels of an LCD Screen](/images/sessions/it-made-easy/photos/s6_lcd_subpixels.jpg)
<span class="image-caption">**Photo 3** — Macro photograph of a laptop LCD screen displaying a rainbow. In the magnified center square, individual red, green, and blue subpixels are visible; the human eye blends them together and perceives continuous colors. Source: Politelyinsulting, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 2.3 The Framebuffer — The "Photograph" in Memory

The GPU does not draw directly onto the screen. Instead, it "paints" the complete image into a dedicated region of video memory called the **Framebuffer**. The display then reads this region and shows whatever it finds there.

- **How much memory does a single frame take?** Let's calculate it for a Full HD screen using 4 bytes per pixel (Red, Green, Blue + an extra *Alpha* channel for transparency):
  - 1920 × 1080 × 4 bytes = **8,294,400 bytes ≈ 8.3 MB** for a single frame.
  - At 4K (3840 × 2160): **≈ 33.2 MB** for a single frame.
  - At 60 frames per second in 4K, roughly **2 GB of raw data every second** travels through the monitor cable. That is why HDMI 2.1 and DisplayPort cables are genuine data superhighways.
- **Double Buffering:** If the GPU drew directly into the framebuffer while the monitor was reading it, you would watch the picture being assembled piece by piece. The solution is to maintain **two** framebuffers:
  - **Front Buffer:** The finished image currently shown on screen.
  - **Back Buffer:** The upcoming image that the GPU is preparing "backstage."
  - Once the new frame is ready, the two buffers swap roles instantaneously (an operation called a **Buffer Swap** or **Page Flip**). Many systems even use three buffers (*Triple Buffering*) so the GPU never has to sit idle.

![Fig. 3 — Pixel, Subpixels, and Framebuffer](/images/sessions/it-made-easy/s6/fig03_pixel_framebuffer.png)
<span class="image-caption">**Fig. 3** — From values in memory to light on the screen:</span>

- **The Framebuffer (left):** A region in VRAM where each pixel occupies 4 bytes: R, G, B, and A.
- **Single-pixel example:** The values (255, 140, 0) describe a vivid orange.
- **Subpixels (right):** On the display, those bytes control the brightness of three subpixels: red at full intensity, green around half, and blue turned off.
- **Memory math:** 1920 × 1080 pixels × 4 bytes ≈ 8.3 MB for a single Full HD frame.

### 2.4 Refresh Rate (Hz) vs. Frames Per Second (FPS)

Two terms that are frequently confused, even though they measure two distinct things:

- **Refresh rate (Hz):** How many times per second **the display** redraws its picture by reading the framebuffer. A 60 Hz monitor refreshes every **16.7 ms**, a 144 Hz monitor every **6.9 ms**, and a 240 Hz monitor every **4.2 ms**.
- **Frames per second (FPS):** How many new images **the GPU** manages to produce in one second. This depends on scene complexity and graphics card power.
- **Frame time budget:** For smooth 60 FPS motion, the entire workload for one frame (application logic on the CPU + rendering on the GPU) must fit inside **16.7 milliseconds**. Whenever a frame takes longer than that, a noticeable hitch appears (*stutter* or *jank*).

### 2.5 Screen Tearing and V-Sync

What happens if the GPU performs a buffer swap right when the monitor is halfway through scanning out the image?

- **Screen Tearing:** The top half of the screen shows the old frame while the bottom half shows the new frame. During fast horizontal motion, the picture looks sliced cleanly across.
- **V-Sync (Vertical Synchronization):** Forces the GPU to wait until the monitor finishes displaying the current frame completely before swapping buffers. Tearing disappears, though if the GPU misses a deadline it must wait for the next refresh cycle — causing frame rate to drop sharply (e.g., from 60 down to 30 FPS) and introducing a slight delay (*input lag*).
- **VRR (Variable Refresh Rate — G-Sync, FreeSync):** The modern solution: instead of the GPU waiting for the monitor, **the monitor waits for the GPU**. The display dynamically adapts its refresh rate in real time to match the exact moment each new frame finishes rendering.

![Fig. 4 — Screen Tearing vs. V-Sync](/images/sessions/it-made-easy/s6/fig04_tearing_vsync.png)
<span class="image-caption">**Fig. 4** — Buffer swap timing: without and with vertical synchronization:</span>

- **Timeline:** Vertical lines mark the refresh intervals of a 60 Hz monitor (every 16.7 ms).
- **Without V-Sync (top):** The GPU swaps buffers the instant a frame finishes, even mid-scanout. Result: a composite screen showing parts of two different frames, separated by a horizontal tear.
- **With V-Sync (bottom):** The swap is deferred until the next refresh boundary. Every displayed frame is whole, though a late frame stays on screen for an extra cycle.

::: tip 💡 QualiAdept Analogy: "The Painter with Two Canvases"
Picture an artist presenting a brand-new painting to an audience every few seconds.

- **Without Double Buffering**, the audience looks right over the painter's shoulder and sees every brushstroke: an unfinished work taking shape in plain view.
- **With Double Buffering**, the painter uses **two easels**. The audience sees only the completed painting on the front easel (*Front Buffer*), while the painter quietly works on the next piece on the rear easel (*Back Buffer*). As soon as it is finished, an assistant spins the two easels around in a split second.
- **Screen Tearing** happens if the assistant spins the easels right while the audience's eyes are scanning from top to bottom: spectators catch half of the old painting and half of the new one.
- **V-Sync** enforces a strict rule: "The assistant may spin the easels only while the stage curtain is closed, between glances."
:::

::: warning 🕵️ The Tester's Eye: Resolutions, Scaling, and "Unusual" Displays
The user's screen is one of the wildest variables in software testing:

- **Windows DPI scaling (100%, 125%, 150%, 200%):** On modern high-resolution laptops, Windows automatically scales up the user interface. A desktop app or website tested exclusively at 100% scaling may suffer from clipped text, overlapping buttons, or blurry images at 150%.
- **Responsive testing:** A web application must work cleanly across viewports ranging from 320 px (compact phones) up to 3840 px (4K monitors). In Playwright, you can control both window dimensions (`viewport`) and pixel density (`deviceScaleFactor`) to simulate high-DPI "Retina" phone screens.
- **Animations and FPS:** Whenever scrolling or animations feel choppy, open the *Performance* tab in Chrome DevTools and record the interaction. Frames exceeding the 16.7 ms budget are flagged in red and pinpoint the exact JavaScript function blocking rendering.
- **Multi-monitor setups:** What happens to your application window when a user unplugs the secondary monitor it was open on? (Spoiler: in many desktop apps, the window remains stranded off-screen in invisible coordinates.)
:::

::: info 🧪 Reflection Exercise
Visit **testufo.com** (the Blur Busters UFO Test) on your computer. The page measures your monitor's true refresh rate alongside the frame rate your browser is actually delivering. What numbers do you see? Next, hold `Ctrl` and scroll your mouse wheel to set page zoom to 150%. How well do you think an application tested exclusively at 100% zoom handles that?
:::

---


<InteractiveChallenge id="it-s6-1" />

## Chapter 3: 3D Rendering, Shaders, and Ray Tracing — Building Virtual Worlds 🫖

::: info 🧠 Perspective
We have seen how the GPU paints pixels into a framebuffer. Yet inside a video game or a 3D CAD tool, there is no pre-made picture waiting to be copied onto the screen. All that exists is a **mathematical description** of a world: object coordinates, camera position, light sources, and surface materials. How does the GPU turn that abstract description, 60 times every second, into a flat 2D image complete with perspective, shadows, and reflections? That process is called **Rendering**.
:::

### 3.1 Virtual Worlds Are Made of Triangles

In 3D graphics, virtually every object — from a coffee mug to a game character — is represented as a wireframe net of simple geometric shapes called a **Mesh**.

- **Vertex:** A point in 3D space defined by three coordinates (X, Y, Z). Alongside position, a vertex can carry additional attributes: color, surface orientation (*normal vector*), or texture coordinates.
- **Triangle:** Three connected vertices form a triangle, the simplest possible flat surface. Why triangles? Because any three points in space always lie on a single flat plane: a triangle can never be "bent" or warped, making math on it fast and unambiguous.
- **Complexity:** A single character in a modern game may consist of tens or hundreds of thousands of triangles, and a full scene can contain millions.
- **Textures:** To make a flat wall look like brick, we don't model every individual brick geometrically. Instead, we wrap a 2D image (a **texture**) onto the triangles, just like hanging wallpaper.

![Photo 4 — The Utah Teapot](/images/sessions/it-made-easy/photos/s6_utah_teapot.jpg)
<span class="image-caption">**Photo 4** — The original physical teapot behind the Utah Teapot, on display at the Computer History Museum (California). In 1975, computer scientist Martin Newell modeled it mathematically at the University of Utah, turning it into the most iconic test object in 3D graphics history — even making cameo appearances in films like Toy Story. Source: The wub, Wikimedia Commons, CC BY-SA 4.0 license.</span>

### 3.2 The Graphics Pipeline — The Image Assembly Line

To turn a world of 3D triangles into a 2D picture, the GPU runs data through a fixed sequence of stages known as the **Graphics Pipeline**:

1. **Vertex Processing (Vertex Shader):** Every vertex is transformed from its 3D "world space" coordinates into 2D screen coordinates. Perspective is applied here so distant objects appear smaller, just as in photography. Mathematically, this means matrix multiplications performed millions of times per frame.
2. **Primitive Assembly:** Vertices are grouped into triangles. Triangles falling outside the camera's field of view are discarded (*Clipping* and *Culling*) to avoid wasting computation.
3. **Rasterization:** Each projected flat triangle is mapped onto the screen's pixel grid. The GPU figures out exactly which pixels each triangle covers. Every such candidate pixel is called a **fragment**.
4. **Fragment Processing (Fragment / Pixel Shader):** For each fragment, the final color is computed by combining surface texture, incoming light, shadows, and reflections. This is usually the most computationally expensive stage.
5. **Depth Testing (Z-Buffer) and Output Merger:** When two triangles overlap the same pixel, which one sits in front? The GPU tracks each pixel's distance from the camera in a dedicated buffer called the **Z-Buffer** (or *Depth Buffer*) and keeps only the closest fragment. The surviving colors are written into Chapter 2's framebuffer.

![Fig. 5 — The Graphics Pipeline](/images/sessions/it-made-easy/s6/fig05_graphics_pipeline.png)
<span class="image-caption">**Fig. 5** — The graphics pipeline: from 3D vertices to colored pixels:</span>

- **Input:** The scene's list of vertices and triangles (Meshes), textures, and light positions.
- **Vertex Shader:** Transforms 3D coordinates into screen coordinates (perspective projection).
- **Rasterization:** Converts each triangle into a set of fragments (candidate pixels).
- **Fragment Shader:** Computes each fragment's color (texture, lighting, shadows).
- **Z-Buffer:** Retains only the fragments closest to the camera.
- **Output:** The finished image written into the framebuffer.

### 3.3 Shaders — Programs That Run on the GPU

Stages 1 and 4 of the pipeline are not hardwired: they are **programmable**. The small programs developers write to control these stages are called **Shaders**.

- **Dedicated languages:** Shaders are written in specialized C-like languages: **GLSL** (for OpenGL and Vulkan), **HLSL** (for DirectX), or **MSL** (for Apple's Metal).
- **Compilation once again:** Just as we saw in Session 5, shader code must be compiled. The graphics card driver translates shaders into machine code tailored to your exact GPU model. That is why launching a modern game for the first time often greets you with a *"Compiling shaders..."* progress bar.
- **Massive parallelism:** The exact same Fragment Shader runs simultaneously across thousands of GPU cores — one instance per pixel.

Here is a minimal Fragment Shader example (in GLSL) that darkens an image:

```glsl
uniform sampler2D inputTexture;   // input image passed as a texture
in vec2 uvCoord;                  // fragment position on the texture
out vec4 finalColor;              // resulting pixel color

void main() {
    vec4 color = texture(inputTexture, uvCoord);       // sample original color
    finalColor = vec4(color.rgb * 0.6, color.a);       // darken it by 40%
}
```

This tiny few-line program executes over two million times for every single Full HD frame — once for each pixel.

- **Graphics APIs:** Applications don't talk directly to raw GPU hardware; they communicate through a standardized "contract" exposed by the driver: **OpenGL** (1992), **DirectX** (Microsoft, 1995), **Metal** (Apple, 2014), **Vulkan** (2016), and — inside web browsers — **WebGL** and **WebGPU**.

### 3.4 Ray Tracing — Physically Simulating Light

Rasterization is blazingly fast, yet it has a fundamental limitation: it merely projects triangles onto a flat screen without truly simulating how light travels through space. Shadows, mirror reflections, and light bouncing off a colored wall all have to be "faked" using clever mathematical shortcuts.

- **The idea behind Ray Tracing:** For every pixel on the screen, we shoot an imaginary ray backward from the viewer's eye (the camera), through that pixel, out into the 3D scene.
  - Does the ray hit an object? We evaluate that surface point's material.
  - From that hit point, we trace secondary rays toward every light source. If another object blocks the path, that point lies in **shadow**.
  - If the surface is glossy or mirrored, we spawn a **reflected** ray. If it is transparent (glass, water), we spawn a **refracted** ray.
- **The cost:** Rendering a single Full HD frame with just a few rays per pixel demands tens or hundreds of millions of ray–triangle intersection tests.
- **From cinema to real-time games:** For decades, ray tracing was reserved exclusively for animated movies and visual effects, where a single frame could take hours to render offline. **Toy Story** (1995), the first feature-length computer-animated film, required entire server farms. In 2018, with its GeForce RTX series, NVIDIA introduced dedicated hardware units (**RT Cores**) that made **real-time** ray tracing feasible in video games.
- **The modern hybrid approach:** Today's games blend both techniques: rasterization quickly builds the base image, while ray tracing selectively adds accurate reflections, shadows, and global illumination. Meanwhile, AI upscaling techniques (NVIDIA DLSS, AMD FSR) reconstruct higher-resolution pixels to win back frame rate.

![Fig. 6 — Rasterization vs. Ray Tracing](/images/sessions/it-made-easy/s6/fig06_raster_vs_raytracing.png)
<span class="image-caption">**Fig. 6** — Two ways to construct the exact same image:</span>

- **Rasterization (left):** Scene triangles are projected onto the screen plane, and the GPU colors the pixels covered by each triangle. Direction: from objects toward the screen.
- **Ray Tracing (right):** A ray leaves the camera through each pixel, hits an object, and spawns shadow rays toward lights plus reflection rays. Direction: from the screen out toward objects and light sources.
- **The trade-off:** Rasterization is fast yet approximate; ray tracing is physically accurate yet far more expensive.

::: tip 💡 QualiAdept Analogy: "Shadow Puppetry vs. the Laser Pointer"
Imagine trying to recreate a room full of objects onto a blank canvas.

- **Rasterization** works like **shadow puppetry** combined with a slide projector: you take each object one by one, project its silhouette onto the canvas, and paint in the area it covers. If one object sits behind another, you paint over it. It is fast and practical, though shadows and mirror reflections have to be faked "by hand" with clever tricks.
- **Ray Tracing** is like standing in the viewer's shoes holding a **laser pointer** and aiming it sequentially through every tiny dot on the canvas. You see what object the beam hits in the room, check whether that spot has a clear line of sight to the ceiling bulb or sits hidden behind a wardrobe's shadow, and follow the beam if it bounces off a mirror. The result is photorealistic, at the cost of repeating the experiment two million times per frame.
:::

::: warning 🕵️ The Tester's Eye: Graphics Glitches and Performance Testing
Testing 3D software (games, CAD tools, product configurators, 3D web maps) comes with its own bug vocabulary:

- **Z-Fighting:** Two surfaces sitting at the exact same depth "fight" for priority in the Z-Buffer, producing a jagged, shimmering striped flicker as the camera moves.
- **Clipping:** A character walks straight through a solid wall, or part of one object pokes unnaturally through another.
- **Texture Pop-in:** High-resolution textures load noticeably late, snapping into focus a second after the blurry object is already visible on screen (a telltale sign that VRAM or storage streaming cannot keep pace).
- **Performance metrics:** Average FPS hides real pain points. A game averaging 60 FPS with occasional 100 ms stalls still feels jarring. That is why QA engineers track **frame time** along with **1% Low** or **p99** percentiles — measuring how slow the worst 1% of frames actually are.
- **Minimum spec testing:** Every graphics-heavy application must be tested on its officially stated **minimum hardware specification** (the weakest supported GPU), never solely on the engineering team's high-end workstations. In the Bonus Chapter, we will see what happens when that rule is ignored.
:::

::: info 🧪 Reflection Exercise
Think back to a video game or 3D app you have used (including Google Earth in 3D view). Have you ever noticed distant buildings popping suddenly into existence, blurry surfaces sharpening after a second, or smoothness plummeting whenever dozens of objects fill the screen? Using the stages of the graphics pipeline, where do you think the bottleneck sat in each of those cases?
:::

---

## Chapter 4: Input Peripherals — Converting Physical Actions into Digital Signals ⌨️

::: info 🧠 Perspective
So far we have followed information flowing **from** the computer **to** the human: from the GPU to the framebuffer and out as light from the display. Yet an interface is a two-way street. Whenever you press a key, move a mouse, or tap a phone screen, a purely mechanical action (a press, a motion, a touch) must be converted into an electrical signal, then into a binary number, and finally into a software event your application understands. In Session 4 we saw the end of this journey (hardware interrupts and drivers). Now let's open up the peripherals themselves to see where it begins.
:::

### 4.1 The Keyboard — The Contact Matrix

A full-size keyboard has well over 100 keys. Wiring every single key directly to its own controller pin would require over 100 separate traces and a massive chip. Engineers devised a much cleaner arrangement: the **Key Matrix**.

- **Row-and-column grid:** Keys sit at the intersections of horizontal conductive tracks (rows) and vertical tracks (columns). With just 8 rows × 16 columns = 24 wires, a controller can monitor up to 128 keys.
- **Matrix scanning:** The keyboard's microcontroller energizes one row at a time and checks which columns receive current. Pressing the key at Row 3, Column 7 closes that switch, causing current to show up on Column 7. The entire grid is scanned hundreds or thousands of times per second.
- **Scan codes:** Every physical key position has a numeric identifier (e.g., the "A" key → `0x04` in the USB HID standard). A keyboard **never sends letters** — it only transmits physical position codes. The Operating System decides, based on your active **keyboard layout** (US English, UK, German, Romanian), which character corresponds to that key. That is why pressing the same physical keys on a German layout swaps Y and Z.
- **Ghosting and Rollover:** When multiple keys are held down simultaneously, current can sneak along unintended paths in the grid, tricking the controller into registering a phantom key that was never pressed (**ghosting**). Budget keyboards block certain 3-key combinations to avoid this; gaming and mechanical keyboards place a tiny diode at every switch to achieve **N-Key Rollover (NKRO)**, registering any number of simultaneous keystrokes accurately.

![Fig. 7 — Keyboard Matrix and Switch Bouncing](/images/sessions/it-made-easy/s6/fig07_keyboard_matrix.png)
<span class="image-caption">**Fig. 7** — How a keyboard detects a keystroke:</span>

- **The matrix (left):** Conductive rows and columns with a switch placed at each intersection.
- **Scanning:** The controller activates rows sequentially; the pressed key (highlighted in orange) closes the circuit between row R2 and column C3.
- **Bouncing (right):** The raw electrical signal from a single press isn't clean — metal contacts physically bounce several times during the first few milliseconds.
- **Debouncing:** The controller waits a few milliseconds for the signal to settle and reports a single clean keystroke.

### 4.2 Bouncing and Debouncing

The metal leaves inside a mechanical switch don't snap shut in one clean motion. At a microscopic scale, they **bounce** off each other several times over the first few milliseconds, causing the electrical signal to chatter rapidly between 0 and 1. Without filtering, pressing "a" once could type `aaaa`.

- **Debouncing:** Keyboard firmware ignores rapid state transitions occurring within a brief window (typically 5–10 ms) right after initial contact.
- **The exact same pattern in software:** UI engineers borrowed the term *debounce* directly from hardware. A live search box doesn't fire an API request after every single keystroke; instead, it waits until the user pauses typing for ~300 ms. Likewise, a well-engineered checkout button ignores a second click arriving milliseconds after the first.

![Photo 5 — Disassembled Mechanical Keyboard Switch](/images/sessions/it-made-easy/photos/s6_cherry_mx.jpg)
<span class="image-caption">**Photo 5** — A disassembled mechanical keyboard switch (Cherry MX Brown): housing, colored stem where the keycap mounts, coil spring, and the internal metal contact leaves that close the circuit — and physically bounce — on every press. Source: Multicherry, Wikimedia Commons, CC BY-SA 4.0 license.</span>

### 4.3 The Mouse — From Wooden Wheels to a Microscopic Camera

- **The first mouse (1964):** Invented by **Douglas Engelbart** and built by engineer Bill English at Stanford Research Institute, it was a carved wooden block riding on two perpendicular metal wheels — one tracking horizontal motion, the other vertical. Engelbart unveiled it publicly in December 1968 during what became legendary as **"The Mother of All Demos,"** showcasing for the very first time the mouse, windowed interfaces, hyperlinks, and live collaborative text editing.
- **Mechanical ball mice (1980s–1990s):** A heavy rubber-coated ball turned two internal rollers whose slotted wheels were read optically. Dust inevitably built up on the rollers, making the cursor skip erratically.
- **Modern optical mice:** Underneath your mouse sits a **tiny high-speed camera** paired with an LED (or infrared laser) illuminating the desk surface. The sensor snaps **thousands of microscopic pictures per second** of the surface grain, and a digital signal processor compares consecutive frames to calculate exact direction and distance moved.
- **DPI / CPI:** Mouse sensitivity is measured in *Dots (Counts) Per Inch*: how many movement counts the mouse reports when moved physically by one inch (2.54 cm). At 1600 DPI, moving the mouse one inch shifts the pointer 1600 pixels (assuming flat OS acceleration).

![Photo 6 — The First Computer Mouse in History](/images/sessions/it-made-easy/photos/s6_first_mouse.jpg)
<span class="image-caption">**Photo 6** — The world's first computer mouse (1964): a wooden single-button prototype with two perpendicular wheels, invented by Douglas Engelbart and built by Bill English at Stanford Research Institute. Displayed at the National Museum of American History, Washington, D.C. Source: Kazuhisa OTSUBO, Wikimedia Commons, CC BY 2.0 license.</span>

### 4.4 Touchscreens

- **Resistive touchscreens (older technology):** Two flexible conductive layers separated by a microscopic air gap. Pressing down physically pushes the layers together, and touch coordinates are calculated from electrical resistance. They require firm pressure and typically register only a single touch point.
- **Capacitive touchscreens (modern smartphones):** Beneath the glass lies a fine grid of transparent electrodes. Because the human body conducts electricity, bringing your finger near the glass alters the **electrostatic capacitance** at nearby grid intersections. The touch controller measures these tiny changes across the entire surface simultaneously, enabling smooth **multi-touch** gestures — popularized worldwide by the original iPhone in 2007. That is also why a standard capacitive screen won't respond to regular winter gloves or a plastic pen tip.

### 4.5 Journey of an Input Event: From Finger to Application

Regardless of the peripheral, every physical input follows the same five-step path:

1. **Sensor:** A key switch, optical mouse sensor, or capacitive grid detects the physical action.
2. **Peripheral microcontroller:** Scans the sensor, debounces noisy signals, and packages the action into binary data.
3. **Bus interface (USB / Bluetooth):** Most input devices adhere to the **USB HID** (*Human Interface Device*) class standard, which is why they work instantly without custom drivers. The host computer periodically **polls** the device: a 125 Hz polling rate checks every 8 ms, while gaming mice and keyboards push 1000 Hz (1 ms) or higher.
4. **Operating System:** Hardware interrupts and OS drivers (Session 4) translate raw device data into a high-level **event** (e.g., "Key A pressed," "Mouse moved +5, −2") and route it to the focused window.
5. **Application:** Processes the event, updates state, and asks the GPU to draw the visual response on the upcoming frame.

The sum of all these delays is called **Input Lag** (end-to-end input latency): the total elapsed time between your physical action and seeing its result light up on screen.

![Fig. 8 — Input Event Path and Latency Budget](/images/sessions/it-made-easy/s6/fig08_input_latency.png)
<span class="image-caption">**Fig. 8** — End-to-end latency from clicking a mouse button to seeing the reaction on screen:</span>

- **Sensor + debouncing:** ~1–5 ms inside the mouse itself.
- **USB polling:** between 1 ms (1000 Hz) and 8 ms (125 Hz).
- **Operating System + application:** event processing and new frame logic (e.g., 5–16 ms).
- **GPU + display scanout:** rendering plus waiting for the monitor's next refresh cycle (e.g., 7–17 ms).
- **Total:** Anywhere from ~15 ms on a tuned gaming rig to 50+ ms on a busy everyday laptop.

::: tip 💡 QualiAdept Analogy: "The Night Watchman and the Rattling Doorbell"
Picture a 128-room hotel arranged across 8 floors with 16 rooms per floor. The night watchman (**the microcontroller**) doesn't run 128 individual wires down to the front desk. Instead, he walks onto each floor (**row**) one by one and glances down the hallway to see which room door (**column**) has its call light on. Because he completes rounds of the entire building hundreds of times per second, no guest request ever goes unnoticed.

Now suppose a guest presses a worn-out doorbell button whose loose metal spring goes **"bzzzz-bz-bz"** three times in a split second. An experienced watchman knows there is **only one** guest standing there and doesn't climb the stairs three separate times — he waits a brief moment for the buzzer to settle (**debouncing**).
:::

::: warning 🕵️ The Tester's Eye: Real Users Don't Just Use a Mouse
Input peripherals harbor countless bugs that casual "happy-path" desk testing never catches:

- **Double-clicking the payment button:** An impatient shopper (or an aging mouse switch developing mechanical "double-click" bounce) can fire two clicks just milliseconds apart. If the UI button doesn't disable itself immediately on the first click — and if the backend lacks idempotency checks — the customer gets charged twice. This is a mandatory test case for every payment, order, or signup form.
- **Keyboard-only navigation (Accessibility):** Can you operate the entire application using only `Tab`, `Shift + Tab`, `Enter`, `Space`, and arrow keys? Is there always a clear visual focus ring? Millions of users with motor or visual impairments (relying on screen readers) depend on keyboard navigation, and accessibility standards (WCAG) mandate it explicitly.
- **Typing speed in automated tests:** In Playwright, `fill()` injects the entire text string at once, whereas `pressSequentially()` simulates typing character by character, firing `keydown` and `keyup` events per key. Autocomplete dropdowns or per-keystroke validators can behave completely differently between the two — and real humans type letter by letter.
- **Diacritics and keyboard layouts:** Test special characters across different OS keyboard layouts! For example, typing Romanian diacritics (`ș, ț, ă, î, â`) using *Romanian (Standard)* versus *Romanian (Legacy)* produces distinct Unicode code points (`ș` with comma below vs. `ş` with cedilla). Searching for `"Brașov"` can silently fail if the database stored `"Braşov"`.
- **Touch vs. mouse click:** Touchscreens have no "hover" state. A navigation menu that opens exclusively on mouse-over is completely unusable on a tablet or phone.
:::

::: info 🧪 Reflection Exercise
Open a login page (for instance, your email provider) and try signing in **without touching your mouse**, using only the keyboard. Was it smooth? Could you tell at every step which element currently had focus? Next, think: what exact test case would you write to verify that an online store's "Pay Now" button is protected against an accidental rapid double-click?
:::

---


<InteractiveChallenge id="it-s6-2" />

## Chapter 5: Digital Audio — From Sound Waves to Analog Signals and PCM 🔊

::: info 🧠 Perspective
In Session 3 we met the core idea behind digital audio: slicing a continuous sound wave into discrete time snapshots (samples) and storing each snapshot as a number. Now let's trace the complete end-to-end audio chain: how a microphone captures air vibrations, how those vibrations become a stream of integers, why Audio CDs settled on the exact rate of 44,100 samples per second, how those numbers turn back into physical motion at your speakers, and why voice calls occasionally lag or crackle.
:::

### 5.1 What Is Sound, Physically?

Sound is a mechanical **pressure wave** traveling through air: air molecules are alternately compressed and rarefied, causing our eardrums to vibrate in sync with those tiny pressure swings. Every sound wave has two primary physical traits:

- **Frequency (Hz):** How many times per second the wave cycle repeats. Frequency determines musical **pitch** (low bass vs. high treble). Concert A (A4), the standard tuning reference for musical instruments, vibrates at **440 Hz**. Healthy young human ears perceive frequencies roughly from **20 Hz to 20,000 Hz (20 kHz)**, with the upper limit gradually declining with age.
- **Amplitude:** How strong the pressure variation is. Amplitude determines **loudness** (quiet vs. loud) and is usually measured in **decibels (dB)** on a logarithmic scale: an increase of 10 dB is perceived by human ears as roughly twice as loud.

### 5.2 The Microphone and ADC — From Moving Air to Numbers

1. **The microphone (transducer):** An ultra-thin diaphragm vibrates in response to incoming sound pressure waves. Its physical motion is converted into a varying **electrical voltage** that mirrors the shape of the acoustic wave. That continuous voltage is an **analog signal**, capable of taking infinitely many intermediate values.
2. **The ADC (Analog-to-Digital Converter):** An electronic circuit that measures that voltage at precisely spaced time intervals (**sampling**) and rounds each measurement to the nearest step on a fixed numerical scale (**quantization**).
3. **PCM (Pulse Code Modulation):** The output is a straightforward stream of integers — one number per sample. Invented in 1937 by British engineer Alec Reeves, uncompressed **PCM** underpins virtually all digital audio: Audio CDs, `.wav` files, digital telephony, and internal OS audio mixers.

![Photo 7 — Studio Condenser Microphone](/images/sessions/it-made-easy/photos/s6_microphone.jpg)
<span class="image-caption">**Photo 7** — A studio condenser microphone (AKG C214). Behind the metal mesh grille sits an ultra-thin diaphragm that vibrates with air molecules and converts acoustic waves into a continuous analog electrical signal. Source: Lucasbosch, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 5.3 Sample Rate and the Nyquist–Shannon Theorem

How frequently must we measure a sound wave so we can reconstruct it faithfully later?

- **The Nyquist–Shannon Sampling Theorem:** To capture and reconstruct a signal without losing information, your sampling rate must be **at least twice** the highest frequency present in that signal.
- **Why 44.1 kHz?** Human hearing tops out near ~20 kHz. Doubling that gives 40 kHz, plus a small engineering margin for analog filter roll-off. Consequently, Sony and Philips standardized the **Audio CD** (1982) at **44,100 samples per second**. Video production and broadcast standardize on **48 kHz**, while recording studios often capture at 96 kHz or 192 kHz.
- **Aliasing:** What happens if a frequency higher than half the sample rate sneaks into the ADC anyway? Instead of vanishing, it folds back and masquerades as a phantom lower-pitched tone that never existed in the original sound. To prevent this, hardware always places an analog **low-pass (anti-aliasing) filter** ahead of the ADC to strip out ultrasonic frequencies. It is the exact acoustic cousin of the wagon-wheel effect in movies, where fast-spinning car wheels appear to rotate backward.

### 5.4 Bit Depth — How Fine Is Your Measuring Ruler?

At every sample instant, the wave's amplitude must be rounded to one of the available discrete levels:

- **16-bit (CD quality):** 2<sup>16</sup> = **65,536** possible amplitude steps, delivering roughly **96 dB** of dynamic range (the span between the faintest representable whisper and the loudest peak).
- **24-bit (studio recording):** 2<sup>24</sup> = **16,777,216** steps, offering a theoretical dynamic range of ~144 dB.
- **Quantization error:** The tiny rounding gap between the true analog voltage and the nearest digital step manifests as a faint background hiss (*quantization noise*). More bits mean finer steps and a quieter noise floor.
- **Clipping:** If an incoming sound wave exceeds the maximum representable number, its peaks get sliced flat right at the ceiling. Digital clipping produces a harsh, unmistakable crunch that cannot be cleanly repaired afterward.

![Fig. 9 — Sampling and Quantization of a Sound Wave](/images/sessions/it-made-easy/s6/fig09_sampling_quantization.png)
<span class="image-caption">**Fig. 9** — How a continuous wave becomes a stream of numbers:</span>

- **Analog wave (blue curve):** The voltage coming from the microphone, continuous in both time and amplitude.
- **Sampling (vertical lines):** The wave is measured at fixed time intervals (at 44.1 kHz, once every ~22.7 microseconds).
- **Quantization (orange dots):** Each measurement is snapped to the nearest permitted level (illustrated here with just 16 levels — 4 bits — for visual clarity).
- **PCM output (bottom):** The resulting sequence of integers stored in a file or sent across a network.

### 5.5 How Much Space Does Audio Take?

Let's calculate the raw bitrate of stereo CD-quality audio:

- 44,100 samples/second × 16 bits × 2 channels (left + right) = **1,411,200 bits per second ≈ 1,411 kbps**.
- One minute of uncompressed CD stereo music takes **≈ 10.6 MB**, so a 60-minute album consumes roughly 635 MB — filling nearly an entire compact disc.
- **Lossless compression (FLAC, ALAC):** Shrinks file size by roughly half without discarding a single bit of audio data, working just like a ZIP archive tailored for sound waves.
- **Lossy compression (MP3, AAC, Opus):** Exploits **psychoacoustics** — permanently discarding sound components the human ear wouldn't notice anyway (for instance, a quiet tone masked by a loud drum hit occurring simultaneously). A 128 kbps MP3 file is roughly **11 times smaller** than raw PCM, while sounding nearly indistinguishable to most listeners in everyday settings.

### 5.6 The Journey Back: DAC, Audio Buffers, and Latency

1. **The application** (Spotify, Microsoft Teams, a game engine) decodes compressed audio back into raw PCM samples.
2. **The audio buffer:** Samples aren't fed to hardware one by one, but in small chunks (e.g., 256 or 512 samples) held inside a **buffer**. The sound card drains this buffer at a rock-steady clock rate, while the Operating System must refill it on time.
3. **The DAC (Digital-to-Analog Converter):** Translates the stream of integers back into a smooth, continuous electrical voltage.
4. **Amplifier and speaker:** The analog voltage is amplified to drive a speaker cone back and forth, pushing air molecules and recreating the physical sound wave.

- **Audio latency:** A 256-sample buffer running at 48 kHz introduces **≈ 5.3 ms** of buffering delay. Larger buffers guard against dropouts at the cost of extra delay. Bluetooth headphones typically add 100 to 300 ms of latency due to codec compression and wireless packet buffering.
- **Buffer Underrun:** If the Operating System fails to refill the audio buffer before it runs dry (for example, because the CPU is stalled under heavy load), the sound card starves for data. The audible result: **clicks, pops, crackles, or brief dropouts**. Fundamentally, audio crackling under load is an OS scheduling problem (Session 4), not a speaker defect!

![Fig. 10 — The Complete Digital Audio Chain](/images/sessions/it-made-easy/s6/fig10_audio_chain.png)
<span class="image-caption">**Fig. 10** — The journey of sound from voice to loudspeaker:</span>

- **Capture:** Microphone → preamplifier → anti-aliasing filter → **ADC**.
- **Digital domain:** Stream of **PCM** samples, ready to be saved, compressed (MP3, AAC, Opus), transmitted over networks, and decoded.
- **Playback:** Audio buffer → **DAC** → amplifier → speaker/headphones.
- **Latency:** Every block adds a slice of delay; buffer size is the primary knob balancing glitch-free stability against responsiveness.

::: tip 💡 QualiAdept Analogy: "The Dance Photographer and the Graduated Ruler"
Suppose you want to record a ballerina's dance routine purely as a list of numbers.

- **Sample rate** is **how many photos you snap per second**. Take just one photo per second and you miss almost every move — playing them back makes her choreography look completely wrong (**aliasing**). Shoot 50 frames per second and you capture even rapid pirouettes faithfully. Nyquist's rule tells you the exact minimum camera speed: at least twice as fast as her quickest movement.
- **Bit depth** is **how finely marked your ruler is** when measuring the height of her fingertips in each photo. A ruler marked only every 10 centimeters (few bits) gives a jerky, coarse description. A millimeter-graduated ruler (many bits) captures subtle grace almost seamlessly.
- **Clipping** happens when the ballerina leaps higher than the top edge of your camera frame: the peak of her jump gets chopped clean off.
:::

::: warning 🕵️ The Tester's Eye: Audio Is a Testable Feature Too
Communication apps, video streaming platforms, e-learning portals, and games all require dedicated audio QA:

- **Sample rate mismatch (the "Chipmunk" effect):** If audio recorded at 44.1 kHz is played back by code assuming 48 kHz without resampling, voices play ~9% faster and noticeably higher-pitched. Conversely, 48 kHz played as 44.1 kHz sounds sluggish and dragged down. This bug crops up regularly in media converters and user-uploaded audio pipelines.
- **Lip Sync:** In video playback or conferencing, humans start noticing audio/video drift once sound lags behind lip motion by more than ~45 ms (or leads it slightly). Always test both wired headsets and Bluetooth earbuds, which add substantial wireless latency.
- **Hot-plugging audio devices mid-session:** What happens when a user plugs in or disconnects headphones right in the middle of a live call? (Recall interrupt testing from Session 4.) Does audio hand over cleanly to the new output, or stay muted/frozen on the disconnected device?
- **Browser autoplay policies:** Modern web browsers block unmuted audio from playing automatically until the user clicks or taps on the page. An automated test running with relaxed flags might pass silently while real visitors hear nothing at all — or vice versa.
- **Automated audio verification:** Even though you cannot "eyeball" sound in headless CI, software can verify audio numerically: checking non-zero signal RMS energy (confirming sound vs. dead silence), peak amplitude (ensuring zero clipping), duration, and dominant FFT frequency of a known test tone.
:::

::: info 🧪 Reflection Exercise
Search online for an "online tone generator" and play a 440 Hz sine wave (start at **low volume** to protect your ears!). Gradually step up the frequency: 5,000 Hz, 10,000 Hz, 15,000 Hz, 17,000 Hz, 19,000 Hz. At what frequency can you no longer hear anything? Based on that experiment, why do you think audio engineers chose 44.1 kHz for CDs rather than 20 kHz or 200 kHz?
:::

---

::: tip 🔬 Continue on the bench: the Embedded & HIL Lab
Here you saw how it works. In the [Embedded & HIL Lab](/en/sessions/embedded-hil/syllabus) you measure and test the same things on a real board (lessons in Romanian):

- [Session 27: the ADC and calibration](/en/sessions/embedded-hil/session-27)
:::

## Bonus Chapter: Pixels, Keystrokes, and Frames That Made History 🕹️

### 1. The Magic Number in Quake III Arena (1999)

In 3D games, lighting calculations require millions of surface and light vectors to be **normalized** (scaled to length 1) every second. Doing that requires computing `1 / sqrt(x)` (the inverse square root) — an operation that was painfully slow on late-1990s CPUs.

- **The trick:** When id Software open-sourced **Quake III Arena** in 2005, programmers stumbled upon a jaw-dropping C function that computed `1 / sqrt(x)` without calling square root or even performing floating-point division. Instead, it reinterpreted the raw IEEE 754 bits of a floating-point number directly as an integer (recall binary representation from Session 3), subtracted half of it from a mysterious hexadecimal constant — **`0x5F3759DF`** — and produced an astonishingly accurate approximation.

```c
float Q_rsqrt(float number) {
    long i;
    float x2, y;
    const float threehalfs = 1.5F;

    x2 = number * 0.5F;
    y  = number;
    i  = * ( long * ) &y;                       // read float bits directly as an integer
    i  = 0x5f3759df - ( i >> 1 );               // the famous "magic number"
    y  = * ( float * ) &i;
    y  = y * ( threehalfs - ( x2 * y * y ) );   // one Newton-Raphson step for accuracy
    return y;
}
```

- **The result:** Less than 0.2% relative error — completely imperceptible in game lighting — running several times faster than standard library math at the time. Although long attributed to id Software's legendary lead programmer **John Carmack**, historical sleuthing traced the algorithm back through Silicon Graphics and academic papers from the late 1980s.
- **The takeaway:** Clever bit-level optimizations can be brilliant, yet they are opaque and risky to maintain. Modern CPUs and GPUs now include dedicated hardware instructions (`rsqrtss`) that beat the software trick cleanly — and whenever approximate math is used, automated unit tests must verify its error bounds explicitly.

![Photo 8 — John Carmack](/images/sessions/it-made-easy/photos/s6_carmack.jpg)
<span class="image-caption">**Photo 8** — John Carmack, co-founder of id Software and lead programmer of Wolfenstein 3D, Doom, and Quake, accepting the Lifetime Achievement Award at the Game Developers Choice Awards in 2010. Source: Official GDC, Wikimedia Commons, CC BY 2.0 license.</span>

### 2. The Operator Who Typed Too Fast (Therac-25, 1985–1987)

The **Therac-25** was a computer-controlled radiation therapy machine deployed in hospitals across the United States and Canada to treat cancer patients. Between 1985 and 1987, at least six catastrophic accidents occurred in which patients received massive radiation overdoses — dozens of times higher than prescribed. Several patients died as a result.

- **Root cause:** A **race condition** — the exact concurrency defect we studied in Session 4 — triggered directly by **operator typing speed**. Experienced hospital technicians entered treatment parameters rapidly from muscle memory. If an operator accidentally selected high-energy X-ray mode and quickly corrected it to low-energy electron mode within an 8-second window while physical magnets were still rotating into place, part of the software failed to register the edit. The console displayed only a cryptic message (*"Malfunction 54"*), which operators had grown accustomed to dismissing, and fired an unshielded full-power beam directly into the patient.
- **Compounding factor:** Earlier models (Therac-6 and Therac-20) included independent **hardware safety interlocks** that physically prevented firing an unattenuated beam. On the Therac-25, hardware interlocks were removed to cut costs because management placed total trust in the software.
- **The takeaway:** Testing must replicate **real-world user behavior**, including rapid muscle-memory typing, mid-flow edits, and human mistakes. A novice tester typing slowly finger-by-finger would never trigger that 8-second race window. Furthermore, cryptic, frequent warning dialogs train users to ignore real danger. Today, the Therac-25 remains a foundational case study in every software engineering and safety-critical QA curriculum.

### 3. The Blockbuster Pulled from the Store (Cyberpunk 2077, 2020)

Developed by Polish studio CD Projekt Red, **Cyberpunk 2077** was one of the most anticipated games of the decade, finally launching on December 10, 2020 after multiple delays.

- **The problem:** On high-end gaming PCs, the game ran reasonably well despite plenty of visual glitches. On base last-generation consoles (PlayStation 4 and Xbox One), however, performance was catastrophic: sub-20 FPS frame rates, severe texture and geometry pop-in, characters T-posing or clipping through walls, and frequent hard crashes.
- **The fallout:** On December 17, 2020 — barely one week after launch — Sony took the unprecedented step of **delisting Cyberpunk 2077 from the PlayStation Store** entirely and offering full refunds to millions of buyers. It took six months of emergency patches before the game was allowed back onto the store in June 2021.
- **The takeaway:** Testing on your **minimum supported hardware** (Chapter 3) is never optional. Performance degradation and rendering glitches (texture pop-in, clipping, erratic frame times) are first-class release blockers that can cost a company millions of euros and years of hard-won reputation.

::: tip 💡 QualiAdept Analogy: "The Live Theater Production"
A game or graphical interface is like a live stage play performed 60 times every second. The GPU is the stagecraft crew painting backdrops at lightning speed, input peripherals are the prompters relaying every audience reaction, and the audio subsystem is the pit orchestra. Audiences never see backstage rehearsals and don't care how intricate the rigging is. They only notice if scenery falls flat (visual glitch), actors respond two beats late (input lag), or the orchestra plays out of time with the singers' lips (lip-sync drift). The QA engineer is the sharp-eyed critic attending dress rehearsals in both grand auditoriums and cramped neighborhood halls — catching every cue slip before opening night.
:::

::: warning 🕵️ The Tester's Eye: Lessons from These Three Stories
- **Test accuracy, not just "does it return a number":** Approximate math (like Quake III's fast inverse square root) is great for game shaders yet unacceptable in medical dosing or banking ledgers. Define explicit numerical tolerances and assert them in tests.
- **Test at real-world human speed:** Both manual exploratory sessions and automated suites must include rapid-fire input, quick backspace-and-correct edits, and unconventional action sequences (remember Therac-25).
- **Never rely on a single layer of defense:** Frontend UI validation never replaces backend validation, and software checks must never be the sole safeguard where hardware interlocks belong.
- **Test on customer hardware, not developer rigs:** Your device test matrix must always include the weakest officially supported machine.
:::

::: info 🧪 Reflection Exercise
Pick an application you use every day (a game, a photo editor, a video-calling app, or even your web browser). What would you define as its realistic "minimum hardware configuration" for testing, and which three concrete metrics would you measure to decide whether it runs smoothly enough to ship?
:::


<InteractiveChallenge id="it-s6-3" />
