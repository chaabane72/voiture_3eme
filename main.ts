/**
 * chaabane_robot_3e : blocs simples pour le robot K-bit (Keyestudio KS0426).
 * Les capteurs donnent une valeur : c'est à l'élève d'écrire ses conditions.
 */

enum CoteVoiture3 {
    //% block="gauche"
    Gauche = 0,
    //% block="droit"
    Droit = 1
}

enum Valeur3 {
    //% block="0"
    Zero = 0,
    //% block="1"
    Un = 1
}

enum SensVoiture3 {
    //% block="avance"
    Avant = 0,
    //% block="recule"
    Arriere = 1
}

//% color="#7A3E9D" icon="\uf1b9" weight=100 block="Robot 3ème"
//% groups="['Capteurs', 'Actionneurs']"
namespace chaabaneRobot3e {

    // ============================================================
    //  RÉGLAGES : les seules lignes à changer si besoin
    // ============================================================
    // Si la gauche et la droite sont inversées, échanger P13 et P12.
    const BROCHE_LIGNE_GAUCHE = DigitalPin.P13
    const BROCHE_LIGNE_DROITE = DigitalPin.P12

    const BROCHE_INFRAROUGE_GAUCHE = DigitalPin.P2
    const BROCHE_INFRAROUGE_DROITE = DigitalPin.P11
    const BROCHE_TRIG = DigitalPin.P14
    const BROCHE_ECHO = DigitalPin.P15
    const BROCHE_LUMIERE = AnalogPin.P1
    const BROCHE_TELECOMMANDE = DigitalPin.P16
    // ============================================================

    // ---------- Circuit PCA9685 (moteurs et LED), en I2C ----------
    const ADRESSE = 0x43
    const VOIE_SENS_GAUCHE = 0
    const VOIE_VITESSE_GAUCHE = 1
    const VOIE_SENS_DROIT = 2
    const VOIE_VITESSE_DROIT = 3
    const VOIE_BLEU = 4
    const VOIE_VERT = 5
    const VOIE_ROUGE = 6
    const MAXI = 4095

    function ecrireRegistre(registre: number, valeur: number): void {
        const b = pins.createBuffer(2)
        b[0] = registre
        b[1] = valeur
        pins.i2cWriteBuffer(ADRESSE, b)
    }

    function ecrireVoie(voie: number, valeur: number): void {
        const b = pins.createBuffer(5)
        b[0] = 0x06 + 4 * voie
        b[1] = 0
        b[2] = 0
        b[3] = valeur & 0xff
        b[4] = (valeur >> 8) & 0xff
        pins.i2cWriteBuffer(ADRESSE, b)
    }

    function demarrer(): void {
        // Déjà réglé ? Sinon (premier ordre, ou robot allumé après la carte), on le règle.
        pins.i2cWriteNumber(ADRESSE, 0x00, NumberFormat.UInt8BE)
        const mode = pins.i2cReadNumber(ADRESSE, NumberFormat.UInt8BE)
        if ((mode & 0x30) == 0x20) return
        ecrireRegistre(0x00, 0x10)  // mise en veille, obligatoire pour régler la fréquence
        ecrireRegistre(0xFE, 121)   // 50 Hz
        ecrireRegistre(0x00, 0x00)  // réveil
        control.waitMicros(5000)
        ecrireRegistre(0x00, 0xA1)
        for (let voie = 0; voie < 4; voie++) ecrireVoie(voie, 0)
        // Les LED sont inversées : 4095 = éteint
        for (let voie = 4; voie < 7; voie++) ecrireVoie(voie, MAXI)
    }

    pins.setPull(BROCHE_LIGNE_GAUCHE, PinPullMode.PullNone)
    pins.setPull(BROCHE_LIGNE_DROITE, PinPullMode.PullNone)
    pins.setPull(BROCHE_INFRAROUGE_GAUCHE, PinPullMode.PullNone)
    pins.setPull(BROCHE_INFRAROUGE_DROITE, PinPullMode.PullNone)
    pins.setPull(BROCHE_TRIG, PinPullMode.PullNone)

    // ==================== Capteurs ====================

    /**
     * Vrai si le capteur de ligne choisi donne cette valeur.
     */
    //% blockId=chaabane_robot3e_ligne_egal
    //% block="capteur de ligne $cote = $valeur"
    //% group="Capteurs" weight=100
    export function capteurLigne(cote: CoteVoiture3, valeur: Valeur3): boolean {
        return pins.digitalReadPin(cote == CoteVoiture3.Gauche ? BROCHE_LIGNE_GAUCHE : BROCHE_LIGNE_DROITE) == valeur
    }

    /**
     * Valeur du capteur infrarouge : 0 ou 1.
     */
    //% blockId=chaabane_robot3e_infrarouge
    //% block="capteur infrarouge $cote"
    //% group="Capteurs" weight=90
    export function capteurInfrarouge(cote: CoteVoiture3): number {
        return pins.digitalReadPin(cote == CoteVoiture3.Gauche ? BROCHE_INFRAROUGE_GAUCHE : BROCHE_INFRAROUGE_DROITE)
    }

    const DISTANCE_MAXI = 400
    let derniereMesure = -1000
    let derniereDistance = DISTANCE_MAXI

    /**
     * Distance mesurée devant le robot, en centimètres. Donne 400 si rien n'est détecté.
     */
    //% blockId=chaabane_robot3e_distance
    //% block="capteur à ultrasons : distance (cm)"
    //% group="Capteurs" weight=80
    export function distance(): number {
        // Au plus une mesure toutes les 50 ms, pour ne pas entendre l'écho précédent
        if (input.runningTime() - derniereMesure < 50) return derniereDistance

        // Attendre la fin d'un écho en cours
        let debut = input.runningTimeMicros()
        while (pins.digitalReadPin(BROCHE_ECHO) == 1 && input.runningTimeMicros() - debut < 40000) { }

        pins.digitalWritePin(BROCHE_TRIG, 0)
        control.waitMicros(2)
        pins.digitalWritePin(BROCHE_TRIG, 1)
        control.waitMicros(10)
        pins.digitalWritePin(BROCHE_TRIG, 0)

        let cm = DISTANCE_MAXI
        // Avec la télécommande, mesure limitée à 1 m : plus rapide, pour ne pas manquer une touche
        const dureeMaxi = telecommandePrete ? 5800 : 23200
        debut = input.runningTimeMicros()
        while (pins.digitalReadPin(BROCHE_ECHO) == 0 && input.runningTimeMicros() - debut < 5000) { }
        if (pins.digitalReadPin(BROCHE_ECHO) == 1) {
            debut = input.runningTimeMicros()
            while (pins.digitalReadPin(BROCHE_ECHO) == 1 && input.runningTimeMicros() - debut < dureeMaxi) { }
            // Le son fait l'aller-retour : 58 microsecondes par centimètre
            const duree = input.runningTimeMicros() - debut
            if (duree < dureeMaxi) cm = Math.round(duree / 58)
        }
        derniereMesure = input.runningTime()
        derniereDistance = cm
        return cm
    }

    /**
     * Luminosité ambiante, de 0 à 1023.
     */
    //% blockId=chaabane_robot3e_luminosite
    //% block="capteur de luminosité"
    //% group="Capteurs" weight=70
    export function luminosite(): number {
        return pins.analogReadPin(BROCHE_LUMIERE)
    }

    // ==================== Télécommande infrarouge ====================

    const DELAI_RELACHE = 250   // sans signal depuis 250 ms : la touche est relâchée
    let telecommandePrete = false
    let bitsRecus = -1
    let commande = 0
    let commandeInverse = 0
    let codeTouche = 0
    let dernierSignal = 0

    function recevoir(duree: number): void {
        if (duree > 3375 && duree < 5625) {             // début d'un message (4,5 ms)
            bitsRecus = 0
            commande = 0
            commandeInverse = 0
        } else if (duree > 1900 && duree < 2800) {      // touche maintenue (2,25 ms)
            bitsRecus = -1
            if (input.runningTime() - dernierSignal < DELAI_RELACHE) dernierSignal = input.runningTime()
        } else if (duree >= 2800) {                     // silence ou signal inconnu
            bitsRecus = -1
        } else if (bitsRecus >= 0) {
            const un = duree > 1100 ? 1 : 0             // 1,69 ms = 1 ; 0,56 ms = 0
            if (bitsRecus >= 24) commandeInverse |= un << (bitsRecus - 24)
            else if (bitsRecus >= 16) commande |= un << (bitsRecus - 16)
            bitsRecus++
            if (bitsRecus == 32) {
                bitsRecus = -1
                if (commande + commandeInverse == 255) {
                    codeTouche = commande
                    dernierSignal = input.runningTime()
                }
            }
        }
    }

    function demarrerTelecommande(): void {
        if (telecommandePrete) return
        telecommandePrete = true
        pins.setPull(BROCHE_TELECOMMANDE, PinPullMode.PullUp)
        pins.onPulsed(BROCHE_TELECOMMANDE, PulseValue.High, function () {
            recevoir(pins.pulseDuration())
        })
    }

    /**
     * Numéro de la touche appuyée sur la télécommande. Donne 0 si aucune touche n'est appuyée.
     */
    //% blockId=chaabane_robot3e_code
    //% block="télécommande : numéro reçu"
    //% group="Capteurs" weight=60
    export function numeroTelecommande(): number {
        demarrerTelecommande()
        if (codeTouche != 0 && input.runningTime() - dernierSignal > DELAI_RELACHE) codeTouche = 0
        return codeTouche
    }

    // ==================== Actionneurs ====================

    /**
     * Commande un moteur jusqu'au prochain ordre. Vitesse 0 : le moteur s'arrête.
     */
    //% blockId=chaabane_robot3e_moteur
    //% block="moteur $cote $sens à $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% inlineInputMode=inline
    //% group="Actionneurs" weight=100
    export function moteur(cote: CoteVoiture3, sens: SensVoiture3, vitesse: number): void {
        demarrer()
        const v = Math.round(Math.constrain(vitesse, 0, 100) * MAXI / 100)
        const s = sens == SensVoiture3.Arriere ? MAXI : 0
        ecrireVoie(cote == CoteVoiture3.Gauche ? VOIE_SENS_GAUCHE : VOIE_SENS_DROIT, s)
        ecrireVoie(cote == CoteVoiture3.Gauche ? VOIE_VITESSE_GAUCHE : VOIE_VITESSE_DROIT, v)
    }

    /**
     * Règle la couleur des LED : trois valeurs de 0 à 255.
     */
    //% blockId=chaabane_robot3e_led
    //% block="LED rouge $rouge vert $vert bleu $bleu"
    //% rouge.min=0 rouge.max=255 rouge.defl=255
    //% vert.min=0 vert.max=255 vert.defl=0
    //% bleu.min=0 bleu.max=255 bleu.defl=0
    //% inlineInputMode=inline
    //% group="Actionneurs" weight=90
    export function led(rouge: number, vert: number, bleu: number): void {
        demarrer()
        ecrireVoie(VOIE_ROUGE, intensite(rouge))
        ecrireVoie(VOIE_VERT, intensite(vert))
        ecrireVoie(VOIE_BLEU, intensite(bleu))
    }

    // Les LED sont inversées : 4095 = éteint, 0 = maximum
    function intensite(valeur: number): number {
        return Math.round(MAXI - Math.constrain(valeur, 0, 255) * MAXI / 255)
    }
}
