# MYWEEK – eerste mobiele versie

Dit is een startpakket voor een Expo / React Native-app. De app bevat:
- Een weekoverzicht van maandag tot zondag
- Een dagselectie
- Voorbeeldafspraken voor school, werk en examen
- Een formulier om lokaal nieuwe activiteiten toe te voegen
- Een donker ontwerp dat geschikt is voor smartphones

## Zo gebruik je dit pakket via GitHub op Android

1. Download en open de ZIP.
2. Open je GitHub-repository `myweek`.
3. Upload `App.js` naar de hoofdmap van je Expo-project en vervang de bestaande `App.js`.
4. Open je Codespace.
5. In de terminal ga je naar de projectmap en start je Expo:
   ```bash
   npx expo start --tunnel
   ```
6. Scan de QR-code met Expo Go, of open de Expo-link die in de terminal verschijnt.

## Belangrijk
Dit is een eerste prototype. De afspraken worden voorlopig alleen tijdens het gebruik in het geheugen bewaard. Ze worden nog niet permanent opgeslagen en er zijn nog geen accounts of synchronisatie. Dat bouwen we in een volgende stap.

Als je nog geen Expo-project hebt, maak het eerst aan met:
```bash
npx create-expo-app@latest myweek-app --template blank
cd myweek-app
```
