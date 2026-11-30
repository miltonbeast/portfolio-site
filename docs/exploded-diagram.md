# Exploded layer diagrams

Every case study can open with an exploded diagram: an isometric stack of layers, from what a visitor sees at the top down to the foundations underneath, with dashed lines showing which part of one layer holds up which part of the layer above.

It is written for two audiences at once. Each layer has a plain English explanation and a technical one, and readers switch between them with the **Simply** and **Technically** buttons.

## How it behaves

- **Wide screens.** The diagram stays in view beside the text. Scrolling through the steps lifts the layers apart one at a time: the selected layer turns from grey to colour, the layers above it lift away, and its connectors light up.
- **Phones.** One layer at a time, chosen with the numbered buttons or the **Next** button under each step.
- **Keyboard.** Every control is a normal button. Arrow keys move between the layer buttons.
- **Reduced motion.** If the reader's device asks for less motion, layers jump into place instead of animating, and the connectors do not flow.
- **No JavaScript.** The diagram shows fully exploded, with every layer's plain and technical text listed underneath. The SVG also has a text description for screen readers.

The script is a separate file, so it works with the site's strict content security policy.

## Adding one to a project

Add a `diagram` block to the project's front matter in `src/content/projects/<project>.md`. The build checks it, and fails with a clear message if, for example, a link names an item that does not exist.

```yaml
diagram:
  title: How it works            # optional, defaults to "How it works"
  intro: One or two sentences shown before the first layer.
  layers:                        # 2 to 5 layers, listed TOP FIRST
    - id: experience             # lowercase letters, digits and hyphens
      name: What you see         # plain English name
      role: The surface          # shown as "Layer 1 of 3: The surface"
      plain: Explanation for anyone.
      technical: Explanation for engineers.
      items:                     # 1 to 6 items per layer
        - id: site
          label: martyneast.co.uk   # 24 characters at most, shown on the diagram
          detail: One technical sentence, shown in the Technically view.
          col: 1                 # optional grid position (columns 1 to 4)
          row: 1                 # optional (rows 1 to 2)
  links:                         # optional dashed connectors
    - from: dns                  # item on a lower layer
      to: site                   # item on a higher layer
      label: what the lower item does for the higher one.
```

## Tips

- **Three to five layers.** Surface (what people use), systems (logic, pipelines, APIs), foundations (data, infrastructure, governance).
- **Line things up.** Put an item in the same column as the thing it supports, so its connector is a straight vertical line.
- **Write the plain text for someone who has never heard of Azure.** Put product names in the technical text and item details.
- **Keep labels short.** They sit on the blocks in the drawing; the detail goes in the text.

The component is `src/components/ExplodedDiagram.astro`, the layout maths is in `src/diagram.ts` and the data format is defined in `src/content.config.ts`.
