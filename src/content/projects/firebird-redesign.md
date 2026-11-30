---
title: Firebird Brewing Co. website concept
summary: A fresh website concept for an award-winning Sussex craft brewery, with eight working pages from the bar and events to buying beer online. Designed and built with AI.
status: live
started: 2026-10-28
stack: [AI assisted design, Claude, Preact, JavaScript, Azure Static Web Apps]
links:
  demo: https://martyneast.co.uk/demos/firebird/
featured: true
order: 4
diagram:
  title: How the concept works
  intro: The concept is a real, clickable website rather than a set of pictures. Here is what sits under it, from the pages you see down to the hosting.
  layers:
    - id: pages
      name: What you see
      role: The surface
      plain: Eight pages that look and behave like a finished website on a phone or a desktop. You can browse the beers, filter the range, plan a party order and read what's on.
      technical: Fluid, responsive layouts with real buttons, links and form fields, keyboard friendly and with readable contrast. Each page keeps its own state, such as the featured beer or the shop filter.
      items:
        - id: home
          label: Home
          detail: A rotating photo hero, a featured beer you can switch, the full range with filters, opening hours that know what day it is, and the latest events.
          col: 1
          row: 1
        - id: shop
          label: Buy online
          detail: Shop and product pages with categories, sorting and formats from cans to 20 litre draught. Prices are examples only.
          col: 2
          row: 1
        - id: visit
          label: Bar and events
          detail: Visiting the bar, tours, quiz nights and workshops, the brewery shop and the brewery's story.
          col: 3
          row: 1
        - id: party
          label: Party beer
          detail: A planner that suggests how much draught beer to order for the number of guests, and an enquiry form.
          col: 4
          row: 1
    - id: build
      name: How it was made
      role: The systems
      plain: I designed the pages with Claude, an AI assistant, on a shared design canvas, then reviewed and refined every screen. A small script turns those designs into a website automatically.
      technical: Pages were designed as templates in Claude's design canvas. A Node build script converts each one into a static page with its template as data and a few kilobytes of Preact to make it interactive.
      items:
        - id: canvas
          label: Claude design canvas
          detail: Each page started as a design on a canvas, iterated with Claude in conversation until it was right.
          col: 1
          row: 1
        - id: script
          label: Build script
          detail: scripts/build-firebird.mjs splits each design into a page, its styles and its logic, and links the pages together.
          col: 2
          row: 1
        - id: renderer
          label: Small renderer
          detail: A tiny renderer on top of Preact, a 4 KB library, fills in each template and keeps it up to date as you click.
          col: 3
          row: 1
    - id: hosting
      name: What holds it up
      role: The foundations
      plain: The concept lives on this website, so it costs nothing extra to host and gets the same security and checks.
      technical: Served from Azure Static Web Apps under the site's strict content security policy, deployed by the same GitHub Actions workflow, and marked so search engines do not index it.
      items:
        - id: swa-host
          label: Static Web Apps
          detail: Hosted at martyneast.co.uk/demos/firebird on the Free plan, next to this site.
          col: 1
          row: 1
        - id: csp
          label: Strict security policy
          detail: Only the site's own scripts, styles, fonts and images can load. The fonts are hosted here rather than fetched from Google.
          col: 2
          row: 1
        - id: noindex
          label: Not indexed
          detail: Every page tells search engines not to list it, so nobody mistakes it for the brewery's own site.
          col: 3
          row: 1
  links:
    - from: home
      to: renderer
      label: Each page is filled in by the renderer
    - from: shop
      to: script
      label: Every page is built from a design
    - from: script
      to: swa-host
      label: Published with the site
---

## Overview

Firebird Brewing Co. is an award-winning craft brewery in Rudgwick, West Sussex, with a bar, shop and events space in a restored brickworks. I built their two previous websites. This concept shows what a fresh direction for the next one could look like.

It is a concept only. It is not the official Firebird website: prices, dates and the shop are examples, nothing can be bought or booked, and every page says so.

![The home page of the Firebird concept, with a large headline over a photo of the brewery](/projects/firebird/home-desktop.webp)

## What it shows

- **Bold and unmistakably Firebird.** Each beer's can colours carry through its pages, with big type and real photos of the brewery and the bar.
- **Visit, drink or buy, straight away.** Today's opening hours, what's on tap and a basket are always one tap away.
- **Built for phones first.** Every page works on a small screen, with large buttons and no sideways scrolling.
- **Useful, not just pretty.** Filters for the range, a party beer planner that works out how much to order, and events with clear dates and prices.

![A beer page, with the can in an arch against the beer's own colours](/projects/firebird/beer-desktop.webp)

## How I built it

I designed the pages with Claude, an AI assistant, on a shared design canvas, describing what I wanted and refining each screen until it was right. I then had Claude write a small build script that turns those designs into a working website on this domain. Working this way let me try and compare ideas quickly and still end up with something you can click through, not just a set of pictures.

![The tours and events page on a phone](/projects/firebird/events-phone.webp)

## Data and access

- **Public information only.** The beers, photos and opening hours come from Firebird's own public material. Prices and event dates are examples.
- **Open to everyone.** Follow "Open the live demo" above. The pages ask search engines not to list them, so they never compete with the brewery's real site.
- **Built entirely on personal accounts and equipment,** in my own time.
