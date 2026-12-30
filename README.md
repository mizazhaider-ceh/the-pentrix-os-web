# The PenTrix OS, website

The website of [The PenTrix OS](https://github.com/mizazhaider-ceh/The-PenTrix-OS), a Debian-based Linux in the making: learn Linux, and test security with permission.

![The PenTrix eagle over a bay between a blue and a red mountain](img/preview.jpg)

## Look at it on your computer

The website is plain HTML, CSS and JavaScript. There is nothing to install or build.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` with a double click is not enough, because the 3D world loads its files over HTTP.

## Put it online

**GitHub Pages:** Settings, Pages, "Deploy from a branch", branch `main`, folder `/ (root)`. The address becomes https://mizazhaider-ceh.github.io/the-pentrix-os-web/ and the pages already use it.

**Vercel or another host:** publish the folder as it is. `vercel.json` adds the security headers. For another address, run this first and commit the result:

```
python3 tools/set-address.py https://your-domain
```

## What is where

| Path | What it is |
|---|---|
| `index.html` | the main page |
| `world.js` | the 3D world (WebGL, no library) |
| `site.js` | the scroll clock, the lesson, the shop and the exam question |
| `desk.js` | the small PenTrix desktop with its windows |
| `dev.js`, `why.js`, `teach.js` | the developer, the "What if" story, the teachers |
| `why/`, `privacy/`, `rules/`, `licences/`, `security/`, `accessibility/` | the quiet pages |
| `w/`, `img/`, `pc/`, `people/`, `font/` | textures, pictures, wallpapers, portraits, fonts |
| `sitemap.xml`, `robots.txt`, `site.webmanifest`, `.well-known/security.txt` | for search engines, browsers and security researchers |

## Rights

The eagle, the logo and the name belong to MIHx01, Muhammad Izaz Haider. The photos belong to the people in them or to their photographers, so please do not use them elsewhere. Fonts and Lenis keep their own licences, see `licences.txt`.

Built by MIHx01, Muhammad Izaz Haider. An independent project based on Debian. Not made or approved by the Debian project.
