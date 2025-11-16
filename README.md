# Function prototype of individual artwork —— TIME-BASED CAT

## 1.Interaction Instructions

This single prototype removed all user interaction from the original group sketch and became a fully time-based, autonomous piece of art.

### How to experience the work：
1. Enter the loading page and the animation starts automatically (no mouse, keyboard or touch input required).
2. In the construction phase (12 seconds), bands appear, grid cells are created, and colored blocks are gradually filled.
3. Cat stage (18 seconds), the cat enters from outside the screen, moves along the calculated path, eats every colored square, and turns them into off-white.
4. Automatic restart, once all colored cells are eaten, the system will reset and start a new generation cycle.
**The entire section is driven solely by millis() time processes.**

## 2.Individual Approach

### Driving Method — Time-Based Animation
I chose a time-based approach as my animation method. Each visual change is determined by elapsed time, with no randomness affecting critical timing and no user input controlling the animation.
#### Overall timetable：
**0–12s: Build phase**
A new vertical or horizontal band is drawn every 350 milliseconds.
When enough grid lines are present, multiple colored rectangles appear at each step.
A grid reminiscent of Mondrian's Broadway boogie-woogie gradually emerges.
**12–30s: Cat stage**
The cat enters the canvas using smooth linear interpolation (`lerp()`).
After entering, it moves cell-by-cell along a computed path.
Each touched cell becomes “eaten,” turning cream-coloured.
**End of cycle & Reset**
Once all cells in the cat’s path are eaten, the animation resets and starts a new cycle. This creates a rhythmic generative system in which structures are built, destroyed and reborn over time.

### Distinctiveness from Others
My version is very different from the others:
1. It does not use interaction, it is completely autonomous animation.
2. It emphasizes timing, not noise, randomness, or user input.
3. The narrative is clear and circular: creation → destruction → rebirth.
4. The cat follows a deterministic path and consumes each colored block, creating a more procedural and sequential visual experience.
5. The visual experience becomes more like a performance piece than an interactive sketch.

### Inspiration Sources
#### Broadway Boogie Woogie — Piet Mondrian
The composition of bands and geometric grids inspired the visual structure of our group project. Building on this foundation, my individual variation transforms the grid into a time-driven cyclical system.
#### Path-Based Game Mechanics — Pac-Man (1980)
Another key inspiration for my personal variation is the classic arcade game Pac-Man. In Pac-Man, the character moves through a grid-based maze and systematically consumes pellets one after the other. This path tracing behavior directly influenced the design of the cat in my time-based animation.

Similar to Pac-Man's traversal, my cat follows a deterministic, cell-by-cell path through a Mondrian-esque grid. The cat does not react to player input, but moves purely based on elapsed time, turning each colored block into off-white as it "eats" it. This introduces an interesting game-like narrative layer on top of the geometric composition, transforming the art painting from a static grid into a dynamic representation of construction and consumption.

My personal variation By combining Mondrian's structured abstraction with Pac-Man's iconic clearing mechanic, the animation gains pace and humor, giving the viewer the feeling of watching miniature characters "clean up" the artwork before the system resets.

## 3. Technical Explanation

### 1. Time-Based Phase System (`millis()`)
All timing behavior is derived from elapsed time:

let elapsed = millis() - cycleStart;
const total = BUILD_DURATION + EAT_DURATION;

This timing logic determines whether the sketch is in the build phase or the cat phase, when the cat's actions are triggered, and when the entire animation is reset.

Reference: 
https://p5js.org/reference/p5/millis/

### 2. Automatic Grid Generation (Bands + Cells)
The construction of the generative grid uses a scheduling system based on setTimeout(). During the build phase, a new grid strip or batch of filled cells is added every 350 milliseconds:

setTimeout(() => beginNext(), 350);

This forms a rhythmic and step-by-step construction process.
When enough horizontal and vertical strips exist, use the following method to place colored cells into the grid area:

const f = cellPick();
if (f) cellFinalize(f);

The boundaries of each cell are derived from:

innerEdges();

It calculates internal edges based on band positions.

Reference: 
https://developer.mozilla.org/en-US/docs/Web/API/setTimeout

### 3. Cat Pathfinding and Eating Logic (Deterministic Cell-by-Cell Traversal)
After the build phase, all colored cells are scanned and converted into structured paths for cats:

allCells.push({ key, cx, cy });

Cells are sorted from top to bottom, then left to right:

allCells.sort((a,b) =>(a.cy === b.cy) ? a.cx-b.cx:a.cy-b.cy);

This produces a deterministic traversal path, similar to classic grid-based games such as Pac-Man.
Cat first uses smooth linear interpolation to enter:

catX = lerp(catStartX, first.cx, t);
catY = lerp(catStartY, first.cy, t);

It then engulfs the cells at a controlled rate:

const stepDuration =effectiveEatDur /catPath.length;
const rawIndex =floor(tEat /stepDuration);

Each step completed means that a cell is eaten:

eatenCells.add(cell.key);

Eaten cells are recolored with a cream tint (COL_C).

Reference: 
https://p5js.org/reference/p5.Vector/lerp/
https://p5js.org/reference/p5/image/
Game path logic inspiration – Pac-Man (Namco, 1980) https://pacman.com/en/history/

### 4. Random Cat Position Every Time It Appears
When the cat reaches the last cell on the path, the system performs a full reset:

resetAllState();
cycleStart = millis();

The reset operation erases everything, creating a cyclical process of becoming, in which the artwork continually constructs itself before being erased by the cat.

### 5. Responsive Canvas & DOM-Based Header Animation
The layout will adapt to screen resizing using built-in callback functions:

function windowResized(){resizeCanvas(windowWidth, windowHeight);}

Animated title text uses DOM manipulation:

document.createElement('div');
div.innerHTML = ...

This allows each character to be dynamically colored every second.

Reference: 
https://p5js.org/reference/p5/resizeCanvas/
https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement

### Modifications from Group Code
Compared to the team version, my prototype removed the spacebar toggle functionality and eliminated all interaction-based behaviors. I converted the entire sketch into a strict time-based loop. I added an element of a cell-eating cat, using off-white to add a “eating cell” visual. Beyond that, I tweaked the scheduling and time constants to get a smoother rhythm.

### External Tools & Techniques
Map and Set
Used to store cell states and eaten blocks
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map

setTimeout()
Controls scheduled grid growth
https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout

DOM manipulation for the animated header
Using document.createElement()
https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement

p5.js Functions Used
millis()
random()
map()
lerp()
image() / loadImage()
rect() / rectMode() / imageMode()
resizeCanvas()
https://p5js.org/reference

### References

Bandai Namco Entertainment Inc. (n.d.). *History – The official site for Pac-Man.* Retrieved November 16, 2025, from https://pacman.com/en/history/

Perlin, K. (1985). An image synthesizer. *ACM SIGGRAPH Computer Graphics, 19*(3), 287–296. https://doi.org/10.1145/325165.325247  

p5.js. (n.d.). *p5.js reference*. Retrieved November 2025, from https://p5js.org/reference  

p5.js. (n.d.). millis(). In *p5.js reference*. Retrieved November 2025, from https://p5js.org/reference/p5/millis/

p5.js. (n.d.). lerp(). In *p5.js reference*. Retrieved November 2025, from https://p5js.org/reference/p5/lerp/

p5.js. (n.d.). image(). In *p5.js reference*. Retrieved November 2025, from https://p5js.org/reference/p5/p5.Image/

p5.js. (n.d.). loadImage(). In *p5.js reference*. Retrieved November 2025, from https://p5js.org/reference/p5/loadImage/

p5.js. (n.d.). resizeCanvas(). In *p5.js reference*. Retrieved November 2025, from https://p5js.org/reference/p5/resizeCanvas/

Mozilla Developer Network. (n.d.). *Window.setTimeout()*. Retrieved November 2025, from https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout  

Mozilla Developer Network. (n.d.). *Map*. Retrieved November 2025, from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map  

Mozilla Developer Network. (n.d.). *Set*. Retrieved November 2025, from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set  

Mozilla Developer Network. (n.d.). *Document.createElement()*. Retrieved November 2025, from https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement  

Mozilla Developer Network. (n.d.). *JavaScript functions*. Retrieved November 2025, from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions  

Museum of Modern Art. (n.d.). *Piet Mondrian – Broadway Boogie Woogie*. Retrieved November 2025, from https://www.moma.org/collection/works/78682

Mondrian, P. (1942–1943). *Broadway Boogie Woogie* [Oil on canvas]. The Museum of Modern Art, New York, NY. https://www.moma.org/collection/works/78682