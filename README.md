# NUMB3RS TCG

**NUMB3RS TCG** (Trading Card Game) es un dinámico juego de mesa digital por turnos, donde la estrategia y la gestión del daño acumulativo son las claves para la victoria. Tu jugada ideal es la paciencia: forzar al oponente a agotar sus defensas y utilizar tus cartas para asestar un golpe letal en el momento justo mediante el uso táctico de recursos numéricos.

Desarrollado en React Native y Expo, este proyecto está pensado para funcionar en entornos móviles de manera fluida y responsiva.

## ⚙️ Mecánicas de Juego

Cada ronda es un duelo intelectual entre dos jugadores (P1 vs P2):

- **Mazo Base:** Ambos jugadores inician la partida con un mazo idéntico compuesto por 10 cartas de **Números**, 2 cartas **Escudo** y 2 cartas **Repetir**. Las cartas son de un solo uso.
- **Daño Acumulado:** Al jugar una carta de *Número*, asestas daño equivalente al valor impreso en la carta, sumado a la cantidad total de puntos generados en turnos anteriores ("Daño Base Acumulado").
- **Escudo (🛡️):** Evade instantáneamente todo el daño proveniente del oponente en el turno activo. Adicionalmente, purga casi todo el historial de daño base acumulado de quien lo lanza, conservando exclusivamente la base del último tiro jugado.
- **Repetir (🔁):** Permite esquivar el daño de un ataque masivo. Sin embargo, si el número proyectado por tu oponente en su último turno es mayor al tuyo, recibes la diferencia como penalización directa a tus puntos de vida (HP). Además, copias tu propio número utilizado en el turno anterior.

## 🚀 Despliegue y Desarrollo Local

Este proyecto utiliza el framework Expo. Para inicializar el servidor de desarrollo, primero debes instalar las dependencias con  `npm install`, a continuación:

```bash
# Iniciar el túnel de desarrollo para dispositivos móviles
npx expo start --tunnel
```

Puedes probar el juego utilizando la aplicación **Expo Go** disponible en las tiendas de Android e iOS, o visualizar su estructura localmente.

## 🤝 Autoría y Créditos

Este juego fue diseñado y programado íntegramente por:

**César Salazar Arriaga (S3CR3TM4STR)**  
💼 [LinkedIn / S3CR3TM4STR](https://www.linkedin.com/in/cesarslink)

## 📄 Licencias

Este repositorio ha sido publicado bajo una configuración de licenciamiento dual para maximizar su capacidad de apertura tanto a nivel de código fuente como de contenido intelectual y artístico:

- **Código Fuente:** Protegido y distribuido bajo los términos de la [Licencia Pública General de GNU v3 (GNU GPLv3)](https://www.gnu.org/licenses/gpl-3.0.html). Garantiza a los usuarios finales la libertad de ejecutar, estudiar, compartir y modificar el software, requiriendo que cualquier versión derivada utilice la misma licencia libre.
- **Contenido y Assets (Mecánicas de Juego):** Distribuido bajo la licencia [Creative Commons Atribución-CompartirIgual 4.0 Internacional (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/).

**Visibilidad:** Pública abierta y libre, Permite que otros remezclen y tranformen el juego.
Cualuier obra derivada debe distribuirse bajo la misma licencia original.
