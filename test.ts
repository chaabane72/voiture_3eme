// Essai : un capteur commande la couleur des LED, les deux moteurs tournent
basic.forever(function () {
    if (chaabaneRobot3e.capteurLigne(CoteRobot.Gauche, ValeurCapteur.Un)) {
        chaabaneRobot3e.led(255, 0, 0)
    } else {
        chaabaneRobot3e.led(0, 0, 255)
    }
    chaabaneRobot3e.moteur(CoteRobot.Gauche, SensMoteur.Avant, 60)
    chaabaneRobot3e.moteur(CoteRobot.Droit, SensMoteur.Avant, 60)
})
