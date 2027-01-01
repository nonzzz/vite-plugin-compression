## 2.6.0

- Compressed files (`.gz`, `.br`, `.zst`) now take the access and modification times of the file they were made from, to the millisecond. Before, they got the time they were written.
- Servers that read `Last-Modified` from the file they send, such as nginx `gzip_static`, now return the same date for a resource whichever encoding is served.
- Applies to both bundled files and files copied from the public directory. With `deleteOriginalAssets`, a bundled file has no source on disk and keeps its write time; a public file takes the time its source had before it was removed.
- No new option.

@mreiden

## 2.5.4

- Fix `generateBundle`

## 2.5.3

- Static directories need to respect excludes

## 2.5.2

- Quiet the console

## 2.5.1

- Adjusted the default configuration of zstd
- Add support for the Vite environment

## 2.5.0

- Add default option for `zstd`
- Add task limiter `scheduler`

### Credits

@bddjr

## 2.4.0

- Add support for rolldown-vite

## 2.3.1

- Fixed where it didn't work with vite manifest plugin.

## 2.3.0

- Add new option `artifacts`.

## 2.2.1

- Enhanced `algorithms` option to accept alias strings in array format.
- Add new option `logLevel` to control log in stdout.

## 2.2.0

- Add compression algorithm aliases.
- The correct variable should be passed when using custom `filename`.

### Credits

@solonovamax

## 2.1.0

- Add `zstd` support. (Use the built-in zstd of nodejs. Note that you need to ensure your local node version)

## 2.0.1

- Fix build script.

## 2.0.0

### Major Changes

- Changed `algorithm` option to `algorithms` (array support)
- Removed `compressionOptions` in favor of new `defineAlgorithm()` helper
- Enhanced API for better developer experience

### New Features

- Support for multiple compression algorithms in a single plugin instance
- New `defineAlgorithm()` helper for better type-safety and options control
- Custom compression algorithm support via function callbacks

### Improvements

- Better TypeScript type definitions
- Simplified configuration for common use cases
- Added comprehensive migration guide
- Added Q&A document for common usage patterns

See the [Migration Guide](./MIGRATION-GUIDE.md) for detailed upgrade instructions.

## 1.4.0

Added build log output for compression result.

This enhancement provides visibility into compression results during the build process, complementing Vite's default reporter by including assets from the public directory in the output statistics.

## 1.3.3

# Patches

- Fix error deps

## 1.3.2

Support Vite6

## 1.3.1

Using `jiek`

## 1.3.0

# Improves

- `tarball` support generate gz archive.

# Patches

- Fix vite@2 can't work.

## 1.2.0

- Support work with plugins that specify hook order.

## 1.1.4

- Migrate to `tar-mini`

## 1.1.3

# Improves

- Option `include` add more defaults.

# Patches

- Fix overload error.

### Credits

@mengdaoshizhongxinyang @silverwind

## 1.1.2

# Improve

- Remove `tar-stream`.

## 1.1.1

# Patches

- Tarball should handle right static sources.

## 1.1.0

# Improve

- Option `include` add default value.

### Credits

@Ibadichan

## 1.0.0

# Background

This is a stable version.

### Major

- Rename plugin `cp` as `tarball` and remove unnecessary options.

### Improves

- Optimize compression task.

## 0.12.0

# Background

### Improves

- expose new plugin `cp`.(a tarball helper)

## 0.11.0

# Background

- Details see #41

## 0.10.6

# Background

### Improves

- Perf types.
- Reduce unnecessary installation packages.

## 0.10.5

# Background

### Improves

- Reduce bundle size.

### Patches

- Fix can't work at monorepo.

## 0.10.4

# Background

- Make options happy

## 0.10.3

# Background

### Patches

- Fix output option duplicate. #39

## 0.10.2

# Background

### Patches

- Fix option `filename` called result same as bundle filename can't work. #31

## 0.10.1

# Background

### Patches

- Fix chunk with side effect can't work with `threshold` #33

## 0.10.0

# Background

### Improve & Features

- Add `skipIfLargerOrEqual` option. #32

### Credits

@vHeemstra @nonzzz

## 0.9.3

# Background

### Improve

- Static Directory support size check.

## 0.9.2

# Background

### Patches

- Fix `filename` same as bundle source name can't work. #30

### Credits

@jglee96 @nonzzz

## 0.9.1

# Background

### Improve

- Reduce unnecessary io (Currently, We don't handle viteMetaData.Becasue vite has already process them)
- Add queue to optimize task processing.

### Patches

- Fix that the file with side effect can't be filterd.
- Static assets can't handle correctly.

## 0.9.0

# Background

- Support multiple process. #27

## 0.8.4

# Background

### Patches

- Fix filter can't work with dynamic source. #25

## 0.8.3

# Background

- Reduce bundle size.
- Perf ReadAll func.

## 0.8.2

# Background

### Patches

- Fix nesting public assets can't work normal. #23

## 0.8.1

# Background

### Patches

- Fix public assets can't work with filter

## 0.8.0

# Background

### Improves & Features

- Support compress public resource. #22

## 0.7.0

# Background

### Improves & Features

- Remove hook order #20
- Remove peerDependencies

## 0.6.3

# Background

### Patches

- Fix type error (#16)

### Credits

@ModyQyW

## 0.6.2

# Background

- Fix bundle error

## 0.6.1

# Background

### Improves & Features

- Perf function type. (Details see #12)
- Add `named exports`.(Some user prefer like their project is full esm. #14)

### Credits

@MZ-Dlovely @ModyQyW

## 0.6.0

# Background

### Improves & Features

- Algorithm will using `gzip` If user pass a error union type.
- Update document usage.

## 0.5.0

# Background

### MINOR

- Migrate vite version.
- Peerdependencies support `vite3` and `vite`.

## 0.4.3

# Background

### Patches

- Fix dynamicImports loose right assets info.(Vite's intenral logic cause it. So we define the order for us plugin).

## 0.4.2

# Background

### Minor

- Perf chunk collect logic. In collect setp. Don't clone a new buffer data.
- Change release file. using `.mjs`,`.js`.

### Others

- Update project dependencies.

## 0.4.1

# Background

### Patches

- Fix dynamicImports can't generator right compressed file.

## 0.4.0

# Background

### Improves & Features

- Add `filename` prop.(Control the generator source name)
- Enhanced type inference.
- Performance optimization.
