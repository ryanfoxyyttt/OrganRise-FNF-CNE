// imports
import funkin.editors.EditorPicker;
import funkin.menus.ModSwitchMenu;
import flixel.text.FlxText;
import flixel.text.FlxTextAlign;
import flixel.text.FlxTextBorderStyle;
import flixel.util.FlxColor;
import flixel.effects.FlxFlicker;
import flixel.sound.FlxSound; // Импорт для работы со звуком
import funkin.backend.chart.Chart;
import funkin.game.PlayState;
import Sys;

// variables
var heart:FlxSprite = null;
var staticc:FlxSprite = null;
var pixelate:CustomShader;
var playButt:FlxText;
var logo:FlxText;
var buttTween1:FlxTween;
var buttTween2:FlxTween;
var pixelTween:FlxTween;
var canSelect:Bool;
var timer:FlxTimer;
var menuAmbience:FlxSound; // Переменная для вашего трека
static var heartClickCount:Int;

function create() {
    // Заглушаем стандартную музыку меню
    if (FlxG.sound.music == null) CoolUtil.playMenuSong();
    if (FlxG.sound.music != null) FlxG.sound.music.volume = 0;

    // Загружаем и запускаем music/menu.ogg с зацикливанием (true)
    menuAmbience = FlxG.sound.load(Paths.music('menu'), 1.0, true);
    menuAmbience.play();

    // creating heart
    heart = new FlxSprite(960, 136);
    heart.frames = Paths.getFrames('menus/mainmenu/heart');
    heart.animation.addByPrefix("beat", "heartbeat", 14, false);
    heart.antialiasing = false;
    heart.scale.set(1.6, 1.6);
    heart.alpha = 0.25;
    add(heart);

    // creating text logo
    logo = new FlxText(0, 0, 0, "Organ Rise", 82);
    logo.font = "fonts/creepynarrows.ttf";
    logo.alignment = FlxTextAlign.CENTER;
    logo.color = FlxColor.RED;
    logo.setBorderStyle(FlxTextBorderStyle.SHADOW, FlxColor.WHITE, 4);
    logo.alpha = 0.15;
    logo.screenCenter(FlxAxes.X);
    logo.y = 120;
    add(logo);
    trace(logo.x, logo.y);

    // creating text button
    playButt = new FlxText(0, 0, 0, "PLAY", 52);
    playButt.font = "fonts/creepynarrows.ttf";
    playButt.alignment = FlxTextAlign.CENTER;
    playButt.color = FlxColor.RED;
    playButt.setBorderStyle(FlxTextBorderStyle.SHADOW, FlxColor.WHITE, 4);
    playButt.alpha = 0.15;
    playButt.screenCenter();
    add(playButt);

    // creating static
    staticc = new FlxSprite(0,0);
    staticc.frames = Paths.getFrames('menus/mainmenu/static');
    staticc.animation.addByPrefix("static", "static", 12, true);
    staticc.animation.play('static');
    staticc.antialiasing = false;
    staticc.alpha = 0.15;
    add(staticc);

    // create pixelate shader
    pixelate = new CustomShader("pixel");

    // configuring shader
    pixelate.size = 2.5;

    // applying shader on heart
    heart.shader = pixelate;
}

function postCreate() {
    FlxG.mouse.visible = true;

    canSelect = true;
}

function update() {
    if (controls.BACK) {
        FlxG.switchState(new TitleState());
    }

    if (FlxG.keys.justPressed.TAB) {
        openSubState(new ModSwitchMenu());
        persistentUpdate = false;
        persistentDraw = true;
    }

    if (FlxG.keys.justPressed.SEVEN) {
        persistentUpdate = false;
        persistentDraw = true;
        openSubState(new EditorPicker());
    }

    if (canSelect) {
        if (FlxG.mouse.overlaps(playButt)) {
            if (buttTween2 != null) {
                buttTween2.cancel();
            }
            buttTween1 =  FlxTween.tween(playButt, { "alpha": 0.58, "scale.x": 1.25, "scale.y": 1.25 }, 0.25, {ease: FlxEase.circOut});
        }

        if (!FlxG.mouse.overlaps(playButt)) {
            if (buttTween1 != null) {
                buttTween1.cancel();
            }
            buttTween2 =  FlxTween.tween(playButt, { "alpha": 0.15, "scale.x": 1, "scale.y": 1 }, 0.25, {ease: FlxEase.circOut});
        }

        if (FlxG.mouse.overlaps(playButt) && FlxG.mouse.justPressed) {
            FlxFlicker.flicker(playButt, 3.6, 0.08, true);
            canSelect = false;
            pixelTween =  FlxTween.tween(pixelate, { "size": 16 }, 5, {ease: FlxEase.quintInOut});
            timer = new FlxTimer().start(3.0, function(_) {
                if (pixelTween != null) pixelTween.cancel();
                FlxFlicker.stopFlickering(playButt);
                heart.shader = null;
                pixelate = null;
                // PlayState.loadSong("dadbattle", "hard");
                // FlxG.switchState(new PlayState());
                FlxG.switchState(new FreeplayState());
            });
        }

        if (FlxG.mouse.overlaps(heart) && FlxG.mouse.justPressed) {
            heartClickCount++;
            heart.animation.paused = true;
            new FlxTimer().start(1.25, ()->{ heart.animation.paused = false; });
            trace("heart clicked " + heartClickCount + " times");

                if (heartClickCount == 67) {
                    trace("67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67 67");
                    FlxG.sound.play(Paths.sound('menu/67'), 1.0, false);
                    new FlxTimer().start(1.67, ()->{ Sys.exit(0); });
                }
        }
    }
}

function beatHit(curBeat:Int) {
    if (canSelect) {
        heart.animation.play('beat', false);
    }
}

function destroy() {
    if (pixelTween != null) pixelTween.cancel();
    FlxFlicker.stopFlickering(playButt);
    heart.shader = null;
    pixelate = null;
    
    // Останавливаем и удаляем ваш трек при выходе из меню
    if (menuAmbience != null) {
        menuAmbience.stop();
        menuAmbience.destroy();
    }
    
    // Возвращаем громкость стандартной музыке
    if (FlxG.sound.music != null) FlxG.sound.music.volume = 1;
}
