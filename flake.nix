{
  description = "Junea development environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs {
          inherit system;
        };
      in {
        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            nodejs_24
            pnpm
            playwright-driver.browsers
          ];

          buildInputs = with pkgs; [
            # Playwright browser dependencies
            gtk3
            gdk-pixbuf
            pango
            cairo
            harfbuzz
            icu
            libxml2
            sqlite
            libxslt
            lcms2
            woff2
            libevent
            libopus
            libgcrypt
            libgpg-error
            libwebp
            libepoxy
            libjpeg
            libpng
            zlib
            fontconfig
            freetype
            libsecret
            libtasn1
            hyphen
            xorg.libX11
            mesa # for libgbm, libEGL, libGLX
            stdenv.cc.cc.lib # for libstdc++
            pcre2
            libpsl
            nghttp2
            xorg.libX11
            xorg.libxcb
            libgudev
            libffi
            libevdev
            dbus
            json-glib
            gnutls
            systemd # for libsystemd
            gcc.cc.lib # for libatomic
          ];

          shellHook = ''
            export NODE_OPTIONS="--enable-source-maps ''${NODE_OPTIONS:-}"
            export PLAYWRIGHT_BROWSERS_PATH="${pkgs.playwright-driver.browsers}"
            export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=true
            export LD_LIBRARY_PATH="${pkgs.lib.makeLibraryPath [
              pkgs.gtk3
              pkgs.gdk-pixbuf
              pkgs.pango
              pkgs.cairo
              pkgs.harfbuzz
              pkgs.icu
              pkgs.libxml2
              pkgs.sqlite
              pkgs.libxslt
              pkgs.lcms2
              pkgs.woff2
              pkgs.libevent
              pkgs.libopus
              pkgs.libgcrypt
              pkgs.libgpg-error
              pkgs.libwebp
              pkgs.libepoxy
              pkgs.libjpeg
              pkgs.libpng
              pkgs.zlib
              pkgs.fontconfig
              pkgs.freetype
              pkgs.libsecret
              pkgs.libtasn1
              pkgs.hyphen
              pkgs.xorg.libX11
              pkgs.mesa
              pkgs.stdenv.cc.cc.lib
              pkgs.pcre2
              pkgs.libpsl
              pkgs.nghttp2
              pkgs.xorg.libxcb
              pkgs.libgudev
              pkgs.libffi
              pkgs.libevdev
              pkgs.dbus
              pkgs.json-glib
              pkgs.gnutls
              pkgs.systemd
              pkgs.gcc.cc.lib
            ]}:$LD_LIBRARY_PATH"
          '';
        };
      });
}

