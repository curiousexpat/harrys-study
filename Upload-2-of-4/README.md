# Harry's Study: install on an iPad using GitHub

Use GitHub Pages to host the app, then add it to the iPad Home Screen from Safari. This version of Harry's Study is an installable web app, not a native App Store app or an `.ipa` file.

## What you need

- **App files:** The accompanying `Harrys-Study-GitHub-Ready.zip`. Extract it before starting; do not upload the ZIP itself as your website.
- **Setup computer:** A Mac or Windows PC for the recommended GitHub Desktop method below, plus a GitHub account. Follow the installation links in [GitHub's Desktop setup guide](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop).
- **iPad:** Safari and an internet connection for installation and the first launch. Test offline operation before relying on it away from Wi-Fi.

## Put the files on GitHub

### Create a repository on your computer

1. Install GitHub Desktop, open it and sign in to GitHub, following [GitHub's setup guide](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop).
2. Choose **File > New repository**, or **Create a New Repository on your Hard Drive** on the welcome screen. [GitHub Desktop instructions](https://docs.github.com/en/desktop/overview/getting-started-with-github-desktop)
3. Set the name to `harrys-study`, choose a local path, tick **Initialize this repository with a README**, then click **Create repository**. [GitHub Desktop instructions](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop)
4. Open the new `harrys-study` folder in Finder or File Explorer. Copy the contents of the extracted app folder into it, not the outer folder itself.

Your repository folder should look like this:

```text
harrys-study/
  index.html
  manifest.json
  sw.js
  .nojekyll
  css/
  js/
  assets/
  licenses/
  README.md
```

The important check is that `index.html` is directly inside `harrys-study`, rather than inside another nested app folder. GitHub Pages needs its entry file at the top of the selected publishing folder. [GitHub Pages entry-file requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

### Commit and publish

1. Return to GitHub Desktop and leave the app files checked in **Changes**. Enter `Add Harry's Study app` in the Summary field, then click **Commit to main** (or the displayed branch name). [GitHub Desktop commit instructions](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop)
2. Click **Publish repository** and, for the straightforward free GitHub Pages route, untick **Keep this code private**, then click **Publish Repository**. This makes the source code public; GitHub Free supports Pages in public repositories. [Publishing with Desktop](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop) and [Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Open the published repository using **Repository > View on GitHub**. [GitHub Desktop instructions](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop)

Do not add private documents, passwords, photos or personal information about your child to this repository. A standard GitHub Pages site is publicly accessible, even when hosted from a private repository on an eligible paid plan. [GitHub Pages visibility guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Upload to GitHub in four parts

GitHub's browser upload accepts fewer than 100 files at a time, and the full app has 168. So `Harrys-Study-Upload-4-Parts.zip` splits it into four folders. Part 1 holds only `index.html`, so the main file goes in first and on its own, directly at the top of the repository. [GitHub upload limits](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

| Folder | Files | Contents |
|---|---|---|
| `Upload-1-of-4` | 1 | `index.html` only |
| `Upload-2-of-4` | 42 | `manifest.json`, `sw.js`, `css`, `js`, fonts, icons, licences |
| `Upload-3-of-4` | 63 | First set of flag files |
| `Upload-4-of-4` | 62 | Remaining flag files |

1. Extract the ZIP on a computer.
2. On GitHub, click **+**, then **New repository**. Name it `harrys-study`, choose **Public**, and click **Create repository**.
3. On the empty repository page, click **uploading an existing file**.
4. **Part 1.** Open `Upload-1-of-4` and drag the single `index.html` file onto the page. Add a message such as "Add index", then click **Commit changes**. Check the repository front page now lists `index.html`.
5. In the repository, click **Add file**, then **Upload files**.
6. **Part 2.** Open `Upload-2-of-4`, select everything inside it (Cmd+A or Ctrl+A) and drag the selection, not the folder itself, onto the page. Wait for the list to finish, then **Commit changes**.
7. **Parts 3 and 4.** Repeat step 5 and 6 for `Upload-3-of-4`, then `Upload-4-of-4`.
8. Finally, check the repository shows `index.html`, `manifest.json`, `sw.js`, and the `css`, `js` and `assets` folders at the top. Open `assets`, then `flags`, to confirm about 125 flag files.

## Turn on GitHub Pages

In your repository on the GitHub website, open **Settings > Pages**, then set the following options and click **Save**. These are the branch-publishing controls documented by [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

| Setting | Choose |
|---|---|
| Source | Deploy from a branch |
| Branch | main, or the branch containing your app files |
| Folder | / (root) |

Once deployment completes, use the website address shown in the Pages settings. Open that published website, not the GitHub repository's file listing.

This app needs no build command or package installation. Its manifest and service worker use relative paths, so keep all supplied files and folders together.

## Choose Harry's app icon (your own picture)

The Home Screen icon comes from three image files in `assets/icons/`. Replace all three with your picture, keeping the exact file names, before you publish (or at any time, then follow the update steps below).

1. **Pick the picture.** A simple, bold, square image works best, such as a photo of Harry or a drawing. Do not rely on the corners, because iPadOS rounds them automatically. Avoid transparent areas, which can turn black.
2. **Make it square.** Crop it to a square in Photos, Preview or any editor. Aim for at least 512 x 512 pixels, saved as PNG.
3. **Create the three files** with these exact names and sizes:
   - `apple-touch-icon.png`, 180 x 180 pixels. iPad Safari uses this one first.
   - `icon-192.png`, 192 x 192 pixels.
   - `icon-512.png`, 512 x 512 pixels.
4. **Mac shortcut:** in Terminal, from the folder containing your square picture (called `harry.png` here), run:

   ```
   sips -z 180 180 harry.png --out apple-touch-icon.png
   sips -z 192 192 harry.png --out icon-192.png
   sips -z 512 512 harry.png --out icon-512.png
   ```

   On Windows, use Paint, Photos or any free image resizer and save the three sizes.
5. **Replace the files.** Copy the three new files into the `assets/icons` folder of your repository, choosing to replace the existing ones.
6. **Commit and push** them in GitHub Desktop (**Commit to main**, then **Push origin**) and wait for GitHub Pages to redeploy.
7. **Refresh the iPad icon.** iPadOS saves the icon when you add the app, so a change does not update an existing icon. Press and hold the old Harry's Study icon, remove it (this deletes the app's saved data, including stars), then reopen the website in Safari and repeat **Add to Home Screen**. If the old icon still appears, close Safari fully, reopen the page, and add it again.

If you change the icon after the first install, also change the `CACHE` version in `sw.js` (for example, to `harry-study-v2.3`) so the app refreshes its saved copy.

## Add it to the iPad Home Screen

1. On the iPad, open **Safari** and visit your published GitHub Pages website.
2. Open Safari's page menu (**View More**, or the Share menu depending on your iPadOS layout), then choose **Add to Home Screen**. [Apple's iPad instructions](https://support.apple.com/guide/ipad/open-as-web-app-ipad8f1f7a29/ipados)
3. If shown, turn on **Open as Web App**, use the name **Harry's Study**, then tap **Add**. [Apple's iPad instructions](https://support.apple.com/guide/ipad/open-as-web-app-ipad8f1f7a29/ipados)
4. Return to the Home Screen and tap the new icon to launch it as an app. [Apple's iPad instructions](https://support.apple.com/guide/ipad/open-as-web-app-ipad8f1f7a29/ipados)

You install it from Safari, not from the GitHub mobile app. There is no App Store submission in this process.

## Initialise and test offline

Perform this check before a journey or handing the app over for offline use. It tests both the cached games and the device's speech support.

1. Keep Wi-Fi on, launch the new Home Screen app and leave it open for about a minute as a precaution.
2. Try a few games, including Flags, Maths and a spoken-word activity.
3. Close the app, enable Airplane Mode, and make sure both Wi-Fi and cellular data are off.
4. Reopen it using its Home Screen icon. Check that the home screen, flags, maths, puzzles, rewards and sounds work.
5. Test the British-English speech and Chinese speech separately while still offline.

### Important voice limitation

The app uses the iPad's speech-synthesis voices; it does not include recorded British-English or Mandarin speech files. Its English voice selection prefers British English, but offline voice availability must be checked on your iPad, and a fallback voice may sound different.

Apple documents voice and dialect selection under **Settings > Accessibility > Spoken Content > Voices**, and enhanced VoiceOver downloads under **Settings > Accessibility > VoiceOver > Speech**. Those settings are for Apple's accessibility features, so they do not establish that every downloaded voice will be available to this app; do not enable VoiceOver merely to use Harry's Study. [Apple's voice guidance](https://support.apple.com/en-gb/111798)

If speech fails offline, reconnect, review the available English (United Kingdom) and Chinese/Mandarin voices, and repeat the offline test. This installation has not been verified on a physical iPad.

## Troubleshooting and updates

- **404 or README instead of the app:** Check that `index.html` is at the repository root and that Pages uses the correct branch and `/ (root)` folder. [GitHub's entry-file requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- **Missing flags or broken layout:** Compare the uploaded `assets`, `css` and `js` folders with the extracted ZIP. Do not rename their files.
- **Works online but not offline:** Reconnect, reopen the Home Screen app, allow it to load, then repeat the offline test. Keep a connection available until this test succeeds.
- **No sound:** Check the app's sound toggle and the iPad's volume, then test speech separately from the reward sound.
- **Different star total:** The app stores stars locally, not in your GitHub account. Do not expect stars from the Perplexity preview to transfer automatically.
- **Protect progress:** Avoid clearing the app's website data if you want to retain locally saved stars. This app has no cloud backup or cross-device progress sync.
- **Future updates:** Replace changed files in the local repository, commit them and click **Push origin**; GitHub republishes changes pushed to the configured Pages source. [Desktop push instructions](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop) and [Pages publishing behaviour](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- **Offline-cache updates:** For future code or asset changes, the maintainer should also change the `CACHE` version in `sw.js`, then verify the updated app online and offline.
