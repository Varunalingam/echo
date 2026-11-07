import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import Phaser from "phaser";
import { StickMan } from "./stick-man.ts";
import { spriteProperties } from "../../utils/sprite/configurations.ts";
import { StickManAction, StickManAnimation, StickManDirection } from "./types.ts";
import { createTestGame, type TestSetupScene } from "../test-setup-scene.ts";

describe("StickMan", () => {
  let game: Phaser.Game;
  let scene: TestSetupScene;

  beforeAll(async () => {
    const testSetup = await createTestGame();
    game = testSetup.game;
    scene = testSetup.scene;
  });

  afterAll(() => {
    game.destroy(true);
  });

  describe("constructor initialization", () => {
    it("should instantiate StickMan with correct position, scale, physics body and initial Idle animation", () => {
      const stickMan = new StickMan(scene, 150, 250, 120, 60);

      expect(stickMan).toBeInstanceOf(Phaser.Physics.Arcade.Sprite);
      expect(stickMan.x).toBe(150);
      expect(stickMan.y).toBe(250);
      expect(stickMan.displayWidth).toBe(120);
      expect(stickMan.displayHeight).toBe(120);

      const expectedBodyWidth = spriteProperties.StickMan.frameWidth! * 0.5;
      const expectedBodyHeight = spriteProperties.StickMan.frameHeight!;
      expect(stickMan.body?.width).toBe(expectedBodyWidth);
      expect(stickMan.body?.height).toBe(expectedBodyHeight);

      expect(stickMan.anims.currentAnim?.key).toBe(StickManAnimation.Idle);

      stickMan.destroy();
    });
  });

  describe("movement transitions and animations", () => {
    it("should directly play target animation when neither previous nor target action has transition animations", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);
      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Initially previousAction is Walk, previousDirection is None.
      // Transition Walk.None -> Walk.Forward (no start/end animation)
      stickMan.movement({
        action: StickManAction.Walk,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).toHaveBeenCalledWith(StickManAnimation.WalkR);
      expect(chainSpy).not.toHaveBeenCalled();
      expect(stickMan.body?.velocity.x).toBe(50);
      expect(stickMan.body?.velocity.y).toBe(0);

      stickMan.destroy();
    });

    it("should directly play target animation when direction changes within the same action", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      // Start by walking forward
      stickMan.movement({
        action: StickManAction.Walk,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Change direction to reverse within the same action (Walk)
      stickMan.movement({
        action: StickManAction.Walk,
        direction: StickManDirection.Reverse,
      });

      expect(playSpy).toHaveBeenCalledWith(StickManAnimation.WalkL);
      expect(chainSpy).not.toHaveBeenCalled();
      expect(stickMan.body?.velocity.x).toBe(-50);
      expect(stickMan.body?.velocity.y).toBe(0);

      stickMan.destroy();
    });

    it("should chain startAnimation to playerAnimation when switching to an action with startAnimation", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);
      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Walk -> Crouch (Crouch has startAnimation StartCrouchR and playerAnimation CrouchR)
      stickMan.movement({
        action: StickManAction.Crouch,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).toHaveBeenCalledWith(StickManAnimation.StartCrouchR);
      expect(chainSpy).toHaveBeenCalledWith(StickManAnimation.CrouchR);
      expect(stickMan.body?.velocity.x).toBe(50);
      expect(stickMan.body?.velocity.y).toBe(0);

      stickMan.destroy();
    });

    it("should chain endAnimation to playerAnimation when switching from an action with endAnimation to one without startAnimation", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      // Transition to Crouch.Forward first so previousAction has endAnimation
      stickMan.movement({
        action: StickManAction.Crouch,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Crouch.Forward -> Walk.Forward (Crouch.Forward has endAnimation: EndCrouchR, Walk has no startAnimation)
      stickMan.movement({
        action: StickManAction.Walk,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).toHaveBeenCalledWith(StickManAnimation.EndCrouchR);
      expect(chainSpy).toHaveBeenCalledWith(StickManAnimation.WalkR);
      expect(stickMan.body?.velocity.x).toBe(50);
      expect(stickMan.body?.velocity.y).toBe(0);

      stickMan.destroy();
    });

    it("should chain endAnimation -> startAnimation -> playerAnimation when both previous and target actions have transition animations", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      // Start in Crouch.Forward (has endAnimation: EndCrouchR)
      stickMan.movement({
        action: StickManAction.Crouch,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Crouch.Forward -> ClimbR.Forward (ClimbR.Forward has startAnimation: SJumpR and playerAnimation: ClimbR)
      stickMan.movement({
        action: StickManAction.ClimbR,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).toHaveBeenCalledWith(StickManAnimation.EndCrouchR);
      expect(chainSpy).toHaveBeenNthCalledWith(1, StickManAnimation.SJumpR);
      expect(chainSpy).toHaveBeenNthCalledWith(2, StickManAnimation.ClimbR);
      expect(stickMan.body?.velocity.x).toBe(0);
      expect(stickMan.body?.velocity.y).toBe(-50);

      stickMan.destroy();
    });

    it("should chain animation instead of playing when previous action is Jump and target has no startAnimation", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      // Transition into Jump
      stickMan.movement({
        action: StickManAction.Jump,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Jump.Forward -> Walk.Forward (Jump has no endAnimation, Walk has no startAnimation)
      stickMan.movement({
        action: StickManAction.Walk,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).not.toHaveBeenCalled();
      expect(chainSpy).toHaveBeenCalledWith(StickManAnimation.WalkR);
      expect(stickMan.body?.velocity.x).toBe(50);
      expect(stickMan.body?.velocity.y).toBe(0);

      stickMan.destroy();
    });

    it("should chain startAnimation and playerAnimation when previous action is Jump and target has startAnimation", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      // Transition into Jump
      stickMan.movement({
        action: StickManAction.Jump,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const chainSpy = vi.spyOn(stickMan, "chain");

      // Jump.Forward -> Crouch.Forward (Jump has no endAnimation, Crouch has startAnimation: StartCrouchR and playerAnimation: CrouchR)
      stickMan.movement({
        action: StickManAction.Crouch,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).not.toHaveBeenCalled();
      expect(chainSpy).toHaveBeenNthCalledWith(1, StickManAnimation.StartCrouchR);
      expect(chainSpy).toHaveBeenNthCalledWith(2, StickManAnimation.CrouchR);
      expect(stickMan.body?.velocity.x).toBe(50);
      expect(stickMan.body?.velocity.y).toBe(0);

      stickMan.destroy();
    });

    it("should ignore redundant movement calls when action and direction are unchanged", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      stickMan.movement({
        action: StickManAction.Run,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const setVelocitySpy = vi.spyOn(stickMan, "setVelocity");

      // Call identical movement
      stickMan.movement({
        action: StickManAction.Run,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).not.toHaveBeenCalled();
      expect(setVelocitySpy).not.toHaveBeenCalled();

      stickMan.destroy();
    });

    it("should ignore redundant movement calls when action is Jump and direction is unchanged", () => {
      const stickMan = new StickMan(scene, 0, 0, 100, 50);

      stickMan.movement({
        action: StickManAction.Jump,
        direction: StickManDirection.Forward,
      });

      const playSpy = vi.spyOn(stickMan, "play");
      const setVelocitySpy = vi.spyOn(stickMan, "setVelocity");

      // Call identical Jump movement
      stickMan.movement({
        action: StickManAction.Jump,
        direction: StickManDirection.Forward,
      });

      expect(playSpy).not.toHaveBeenCalled();
      expect(setVelocitySpy).not.toHaveBeenCalled();

      stickMan.destroy();
    });

    it("should correctly apply custom speed to velocity", () => {
      const customSpeed = 120;
      const stickMan = new StickMan(scene, 0, 0, 100, customSpeed);

      // Run Reverse: vX = -2, vY = 0 -> velocityX = -240
      stickMan.movement({
        action: StickManAction.Run,
        direction: StickManDirection.Reverse,
      });
      expect(stickMan.body?.velocity.x).toBe(-240);
      expect(stickMan.body?.velocity.y).toBe(0);

      // ClimbL Reverse: vX = 0, vY = 1 -> velocityY = 120
      stickMan.movement({
        action: StickManAction.ClimbL,
        direction: StickManDirection.Reverse,
      });
      expect(stickMan.body?.velocity.x).toBe(0);
      expect(stickMan.body?.velocity.y).toBe(120);

      stickMan.destroy();
    });
  });
});
