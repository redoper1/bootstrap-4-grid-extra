# bootstrap-4-grid-extra
 Grid and layout utilities extracted from Bootstrap 4 with little extra features. Easy to edit to fit to your needs.

# Instructions
Install by direct download or by clone from Github repository or from npm repository.

Include one of the precompiled CSS files (*boostrap-grid.css*/*boostrap-grid.min.css* or *boostrap-grid-extra.css*/*boostrap-grid-extra.min.css* with additional breakpoints) in your site or customize and then compile your desired SCSS file with use of Gulp and its extension with included configuration gulpfile.

# Included
- Standard [Bootstrap grid classes](https://getbootstrap.com/docs/4.3/layout/grid/)
- Standard [Bootstrap responsive utility classes](https://getbootstrap.com/docs/4.3/layout/utilities-for-layout/)
- Precompiled stylesheets with basic grid and grid with extra breakpoint and container with definitions
- SCSS files *bootstrap-grid.scss* and *bootstrap-grid-etxra.scss* for building your own bootstrap grid, including variables for the grid ( grid-columns, and gutter-width) as well as breakpoint declarations

# What's not included:
- Remaining modules of Bootstrap and it's JS files

## Build and regression tests

The Gulp build uses Dart Sass (not node-sass) with Node.js 26 in CI. The compiler stays on Sass 1.x while Bootstrap 4 retains its legacy Sass imports and division syntax.

```sh
npm ci
npm run build
npm test
```

`npm run build` regenerates the normal and minified stylesheets in `css/`. `npm test` builds both grid variants in a temporary directory, parses the resulting CSS, checks the standard breakpoints and the extra `xxl` (1440px), `xxxl` (2560px), `xxxxl` (3840px) breakpoints, container widths, columns, offsets, row columns, order and layout utilities. It verifies all four outputs without modifying checked-in CSS.
