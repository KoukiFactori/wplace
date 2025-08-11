# WPlace

A collection of small scripts I made to play with Wplace tile data  
Just a fun project to learn, don't expect anything

## Scripts

- Given a list of tiles at any smaller zoom level (<= 11), get all pixel tiles (zoom level 11)
- Download the tiles using pupeeteer-core (path hardcoded to Chrome on Windows rn)
- Apply a pixel density filter on all images (not optimized, really REALLY slow)
- Merge all images to create a tileset with several zoom levels (6 - 11)

## Server

map.html display just a leaflet map with an Earth layer from OpenStreetMap and a TileLayer using the images generated with the script before