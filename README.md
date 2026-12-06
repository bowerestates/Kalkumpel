# Kalkumpel

Build the Kalkumpel calorie and nutrition tracking web app with the entire user interface in native German (friendly "Du" tone, no technical jargon, clean and simple language, with code and backend in English).

Key requirements:
1. Onboarding Flow:
- Welcome screen with Kalkumpel branding (mint/emerald flame logo and dark teal styling)
- Multi-step questionnaire: primary goal (weight loss, muscle gain, maintenance), gender, age, height, current weight, target weight, activity level, dietary preferences, and timeline/pace
- Interactive calculation & reveal screen calculating personalized daily calorie target and macronutrient split (protein, carbs, fat)
- Feature highlights and social proof / review cards
- Paywall / subscription preview screen (monthly and annual options with free trial highlight)

2. Core App & Dashboard:
- Main daily dashboard showing remaining calories, consumed calories, and progress rings for calories and macros (protein, carbs, fats)
- Meal logging interface: AI meal photo scanner simulation / upload, manual entry, and barcode search
- Daily food log grouped by meals (Frühstück, Mittagessen, Abendessen, Snacks)
- Streak tracker and weight progress logging
- Settings page with language preference toggle (German default, optional English) and profile management

Design:
- Mobile-first responsive app shell matching a clean, modern iOS fitness app look
- Brand colors: Emerald accent (#10B981), dark teal/slate backgrounds, crisp typography, accessible high-contrast cards

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/702ddd70-4b4d-47e4-a395-a1484d81b5b7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
