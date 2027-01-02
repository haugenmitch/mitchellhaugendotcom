---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'worlds in collision'
pubDate: 2027-01-01
description: 'Venus, Earth, and Mars are on a collision course. Which pair will collide first?'
author: 'Mitchell Haugen'
tags: ['physics', 'geometry']
---

What would happen if the Sun disappeared? The planets would continue on in straight lines tangential to where they were in their orbits at the time of the Sun's disappearance--more or less. This would, generally speaking, be a bad thing for humanity. Now imagine the Sun disappeared at just the right time such that Earth and Mars were on a collision course. But that's not all--Earth and Venus are also on a collision course! **Which pair of planets will collide first?**

<figure class="figure">
<svg class="cc-diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500" width="600" role="img" aria-label="Two planets on a collision course">
<defs><marker id="cc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--fg)"/></marker></defs>
<style>.cc-diagram .cc-orbit{fill:none;stroke:var(--line);stroke-width:2}.cc-diagram .cc-orbit-dir{fill:none;stroke:var(--dim);stroke-width:2.5}.cc-diagram .cc-radius{stroke:var(--dim);stroke-width:1.5;stroke-dasharray:5 5}.cc-diagram .cc-hyp{stroke:var(--line);stroke-width:1.5;stroke-dasharray:3 6}.cc-diagram .cc-path{stroke:var(--fg);stroke-width:2}.cc-diagram .cc-thin{fill:none;stroke:var(--dim);stroke-width:1.5}.cc-diagram .cc-lbl{fill:var(--fg);font-weight:700}.cc-diagram .cc-dim{fill:var(--dim)}.cc-diagram .cc-len{fill:var(--teal)}</style>
<rect width="600" height="500" style="fill:var(--bar)"/>
<circle cx="300" cy="270" r="190.0" class="cc-orbit"/>
<circle cx="300" cy="270" r="133.0" class="cc-orbit"/>
<polyline points="128.0,373.0 144.4,379.0 144.4,361.6" class="cc-orbit-dir"/>
<polyline points="174.7,340.3 191.1,346.3 191.1,328.9" class="cc-orbit-dir"/>
<polyline points="455.6,396.4 455.6,379.0 439.3,384.9" class="cc-orbit-dir"/>
<polyline points="408.9,363.7 408.9,346.3 392.6,352.2" class="cc-orbit-dir"/>
<line x1="332.8" y1="141.1" x2="92.7" y2="80.0" class="cc-path"/>
<line x1="300.0" y1="80.0" x2="39.5" y2="80.0" class="cc-path" marker-end="url(#cc-arrow)"/>
<circle cx="300.0" cy="270.0" r="9" style="fill:var(--yellow)"/>
<circle cx="300.0" cy="80.0" r="7" style="fill:var(--blue)"/>
<circle cx="332.8" cy="141.1" r="6" style="fill:var(--orange)"/>
<circle cx="92.7" cy="80.0" r="5" style="fill:var(--red)"/>
<text x="300.0" y="300.0" class="cc-lbl" text-anchor="middle">S</text>
<text x="314.0" y="68.0" class="cc-lbl" text-anchor="start">E</text>
<text x="344.8" y="133.1" class="cc-lbl" text-anchor="start">V</text>
<text x="92.7" y="64.0" class="cc-lbl" text-anchor="middle">C</text>
</svg>
<figcaption>planets V and E fly off along their tangents and collide at C</figcaption>
</figure>

Because I'm not a monster, I'll allow you to assume all orbits were circular and in the same plane. Also, you may ignore the gravitational effects the planets would have on each other and treat them as point masses (they have 0 radius).

<details>
<summary>hint</summary>

I didn't provide orbital radii or velocity as it's not necessary to solve the problem. It's enough to
know:

1. Venus, Earth, and Mars orbit the Sun in that order from closest to furthest
2. Orbital velocity is proportional to the root of the orbital radius

</details>

<details>
<summary>solution</summary>

**Venus and Earth will collide before Earth and Mars collide.** This is because the inner pair of planets always collides first regardless of the respective distances.

In order to prove this, we need to calculate the time to collision of a pair of planets, then compare this time between the two pairs.

Take two planets on circular orbits around the Sun $S$: an inner one $V$ at radius $r$ and an outer one $E$ at radius $R$. Because a circular orbit's speed is proportional to the square root of its radius, the two planets have the following velocities:

$$
v_E = \frac{1}{\sqrt{R}} \qquad v_V = \frac{1}{\sqrt{r}}
$$

If you wanted to calculate the true velocity of the planets in useful units, you would need to take the [gravitational constant](https://en.wikipedia.org/wiki/Gravitational_constant) into account. But due to the nature of our problem, that will cancel out, so we can ignore it.

When the Sun disappears, each planet flies off along the tangent to its orbit, and the two paths cross at $C$. If they collide there after a time $t$ then the outer planet has traveled a distance of $t/\sqrt{R}$ and the inner one a distance of $t/\sqrt{r}$.

<figure class="figure">
<svg class="cc-diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500" width="600" role="img" aria-label="Two planets on a collision course--diagram annotated">
<defs><marker id="cc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--fg)"/></marker></defs>
<style>.cc-diagram .cc-orbit{fill:none;stroke:var(--line);stroke-width:2}.cc-diagram .cc-orbit-dir{fill:none;stroke:var(--dim);stroke-width:2.5}.cc-diagram .cc-radius{stroke:var(--dim);stroke-width:1.5;stroke-dasharray:5 5}.cc-diagram .cc-hyp{stroke:var(--line);stroke-width:1.5;stroke-dasharray:3 6}.cc-diagram .cc-path{stroke:var(--fg);stroke-width:2}.cc-diagram .cc-thin{fill:none;stroke:var(--dim);stroke-width:1.5}.cc-diagram .cc-lbl{fill:var(--fg);font-weight:700}.cc-diagram .cc-dim{fill:var(--dim)}.cc-diagram .cc-len{fill:var(--teal)}</style>
<rect width="600" height="500" style="fill:var(--bar)"/>
<circle cx="300" cy="270" r="190.0" class="cc-orbit"/>
<circle cx="300" cy="270" r="133.0" class="cc-orbit"/>
<polyline points="128.0,373.0 144.4,379.0 144.4,361.6" class="cc-orbit-dir"/>
<polyline points="174.7,340.3 191.1,346.3 191.1,328.9" class="cc-orbit-dir"/>
<polyline points="455.6,396.4 455.6,379.0 439.3,384.9" class="cc-orbit-dir"/>
<polyline points="408.9,363.7 408.9,346.3 392.6,352.2" class="cc-orbit-dir"/>
<line x1="300.0" y1="270.0" x2="92.7" y2="80.0" class="cc-hyp"/>
<line x1="300.0" y1="270.0" x2="300.0" y2="80.0" class="cc-radius"/>
<line x1="300.0" y1="270.0" x2="332.8" y2="141.1" class="cc-radius"/>
<polyline points="300.0,93.3 286.7,93.3 286.7,80.0" class="cc-thin"/>
<polyline points="329.5,154.0 316.6,150.7 319.9,137.8" class="cc-thin"/>
<line x1="332.8" y1="141.1" x2="92.7" y2="80.0" class="cc-path"/>
<line x1="300.0" y1="80.0" x2="39.5" y2="80.0" class="cc-path" marker-end="url(#cc-arrow)"/>
<circle cx="300.0" cy="270.0" r="9" style="fill:var(--yellow)"/>
<circle cx="300.0" cy="80.0" r="7" style="fill:var(--blue)"/>
<circle cx="332.8" cy="141.1" r="6" style="fill:var(--orange)"/>
<circle cx="92.7" cy="80.0" r="5" style="fill:var(--red)"/>
<text x="300.0" y="300.0" class="cc-lbl" text-anchor="middle">S</text>
<text x="314.0" y="68.0" class="cc-lbl" text-anchor="start">E</text>
<text x="344.8" y="133.1" class="cc-lbl" text-anchor="start">V</text>
<text x="92.7" y="64.0" class="cc-lbl" text-anchor="middle">C</text>
<text x="290.0" y="175.0" class="cc-dim" text-anchor="end">R</text>
<text x="328.4" y="213.6" class="cc-dim" text-anchor="start">r</text>
<text x="196.4" y="68.0" class="cc-len" text-anchor="middle">t/√R</text>
<text x="224.8" y="136.6" class="cc-len" text-anchor="middle">t/√r</text>
</svg>
<figcaption>planets V and E form right triangles with the Sun and collision point</figcaption>
</figure>

Each tangent is perpendicular to its radius, so $SEC$ and $SVC$ are right triangles that share the hypotenuse $\overline{SC}$:

$$
\overline{SC} = \sqrt{R^2 + \frac{t^2}{R}} = \sqrt{r^2 + \frac{t^2}{r}}
$$

Solve for $t$:

$$
\begin{aligned}
R^2 + \frac{t^2}{R} &= r^2 + \frac{t^2}{r} \\[0.6em]
\frac{t^2}{R} - \frac{t^2}{r} &= r^2 - R^2 \\[0.6em]
\frac{rt^2 - Rt^2}{Rr} &= r^2 - R^2 \\[0.6em]
t^2 \, \frac{r - R}{Rr} &= r^2 - R^2 \\[0.6em]
t^2 &= \frac{Rr^3 - R^3 r}{r - R} \\[0.6em]
t &= \sqrt{\frac{Rr^3 - R^3 r}{r - R}} \\[0.6em]
t &= \sqrt{Rr(R + r)}
\end{aligned}
$$

The collision time is dependent on both radii, and either radius growing means the collision time grows. Both pairs include Earth, and Venus is closer to the Sun than Mars, so **therefore the collision time must be smaller for Venus and Earth** than for Earth and Mars.

</details>

### backstory

I came up with this puzzle to share on a "Friday Puzzle" Teams channel at an old aerospace job. It was my first post and I had set myself the goal of creating a space-related puzzle that didn't require industry-specific knowledge. It's a little simplistic, but I think I did alright with it. And it got a pretty good response, so it has always had a special place in my heart. I hope you enjoy it as well!

Also, the name is a nod to a track from my favorite album from [one of my favorite bands](https://god-is-an-astronaut.bandcamp.com/album/age-of-the-fifth-sun). I recommend listening to it while solving this puzzle!
