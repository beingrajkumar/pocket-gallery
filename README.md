# Pocket Gallery

Pocket APP is a mobile art gallery for exploring, viewing, and saving artwork from the Cleveland Museum of Art Open Access collection. Browse artworks, search by keyword or culture, open detailed artwork pages, and keep favorites locally on the device.

The app includes configurable display options and a high - contrast dark theme for an accessible viewing experience.

## SDK versions

- Expo SDK: 58
- React: 19.3.0
- React Native: 0.88.2

## Design

### Core screens

| Explore                                                         | Artwork detail                                                 | Display settings                                                           |
| --------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <img src="design/explore.png" alt="Explore screen" width="220"> | <img src="design/detail.png" alt="Artwork detail" width="220"> | <img src="design/display_settings.png" alt="Display settings" width="220"> |

| Saved gallery                                                | Saved artwork post                                                          |
| ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| <img src="design/saved.png" alt="Saved gallery" width="220"> | <img src="design/saved_with_post.png" alt="Saved artwork post" width="220"> |

### Dark contrast

| Explore                                                                                                 | Detail                                                                                                | Saved                                                                                               |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| <img src="design/ui_dark_contrast/contrast_explore.png" alt="Dark contrast explore screen" width="220"> | <img src="design/ui_dark_contrast/contrast_detail.png" alt="Dark contrast detail screen" width="220"> | <img src="design/ui_dark_contrast/contrast_saved.png" alt="Dark contrast saved screen" width="220"> |

| Contrast mode toggle                                                                                | Detail bottom                                                                                                |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| <img src="design/ui_dark_contrast/contrast_mode_toggle.png" alt="Contrast mode toggle" width="220"> | <img src="design/ui_dark_contrast/detail_bottom_contrast.png" alt="Dark contrast detail bottom" width="220"> |

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
