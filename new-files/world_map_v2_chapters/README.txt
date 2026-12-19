Aldermere world map v2 - chapters, side missions and route splits as map nodes
Map art is 384x216 native; scale by integer factors only (x4 = 1536x864, x5 = 1920x1080).

data/world-map-nodes.ts     typed node graph (65 nodes, 69 edges) + helpers; imports GuildRegion and WorldLocationId
data/world_map_nodes.json   same data for tools
layers/worldmap_base.png    terrain + props + roads
layers/worldmap_terrain_only.png + worldmap_roads_overlay.png   if you reveal roads yourself
layers/fog_act2..4.png      dithered fog for acts not yet unlocked
sprites/                    blank node rings (story/mini-boss/boss/side/echo x available/cleared/locked), ambush badge,
                            3x5 digit strip, location icons and platforms (PNG + SVG)
previews/                   seven game states + legend
