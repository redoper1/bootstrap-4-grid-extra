let gulp = require('gulp');
let sass = require('gulp-sass')(require('sass'));
const outputDir = (process.env.GRID_CSS_OUTPUT_DIR || './css').replace(/\\/g, '/');
let cleanCSS = require('gulp-clean-css');
let sourcemaps = require('gulp-sourcemaps');
const { pipeline } = require('node:stream/promises');
var rename = require('gulp-rename');

async function compileStyles(source) {
    const { default: autoprefixer } = await import('gulp-autoprefixer');
    await pipeline(
        gulp.src(source),
        sourcemaps.init(),
        sass(),
        autoprefixer(),
        sourcemaps.write(),
        gulp.dest(outputDir)
    );
}

gulp.task('styles-basic', () => compileStyles('./scss/basic/bootstrap-grid.scss'));
gulp.task('styles-extra', () => compileStyles('./scss/extra/bootstrap-grid-extra.scss'));

gulp.task('minifycss-basic', function () {
    return gulp.src(`${outputDir}/bootstrap-grid.css`)
        .pipe(cleanCSS({restructuring: false}))
        .pipe(rename({
            suffix: '.min'
        }))
        .pipe(gulp.dest(outputDir));
});

gulp.task('minifycss-extra', function () {
    return gulp.src(`${outputDir}/bootstrap-grid-extra.css`)
        .pipe(cleanCSS({restructuring: false}))
        .pipe(rename({
            suffix: '.min'
        }))
        .pipe(gulp.dest(outputDir));
});

gulp.task('build', gulp.series(
    gulp.parallel('styles-basic', 'styles-extra'),
    gulp.parallel('minifycss-basic', 'minifycss-extra'))
);

gulp.task('watch', function () {
    gulp.watch(['./scss/**/*.scss', './scss/*.scss'], gulp.parallel('build'));
});

gulp.task('default', gulp.parallel('build'));