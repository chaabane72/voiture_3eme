// Essai : un capteur commande la couleur des LED, les deux moteurs tournent
basic.forever(function () {
    if (chaabaneRobot3e.capteurLigne(CoteVoiture3.Gauche, Valeur3.Un)) {
        chaabaneRobot3e.led(255, 0, 0)
    } else {
        chaabaneRobot3e.led(0, 0, 255)
    }
    chaabaneRobot3e.moteur(CoteVoiture3.Gauche, SensVoiture3.Avant, 60)
    chaabaneRobot3e.moteur(CoteVoiture3.Droit, SensVoiture3.Avant, 60)
})
