# Slim ONNX Runtime build for Sátni FST (build.sh). Extends the app's Android build image with the NDK, CMake and Ninja.
FROM satni-fst-android-build
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pip ninja-build git ca-certificates patch zip \
    && rm -rf /var/lib/apt/lists/* && pip3 install --no-cache-dir "cmake==3.31.6" "numpy<2" flatbuffers
RUN $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "ndk;27.2.12479018" "platforms;android-34" "build-tools;30.0.3" >/dev/null && chmod -R a+rX $ANDROID_HOME
ENV ANDROID_NDK_HOME=/opt/android-sdk/ndk/27.2.12479018
