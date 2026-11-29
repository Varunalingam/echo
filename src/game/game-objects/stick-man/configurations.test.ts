import { describe, expect, it } from "vitest";
import { Sprite } from "../../utils/sprite/types.ts";
import { animations, playerMovement } from "./configurations.ts";
import { StickManAction, StickManAnimation, StickManDirection } from "./types.ts";

describe("stick-man configurations", () => {
  describe("animations", () => {
    it("should define all StickManAnimation enum values in animations list", () => {
      const definedAnimationKeys = new Set(animations.map((a) => a.key));
      const expectedAnimationKeys = Object.values(StickManAnimation);

      for (const expectedKey of expectedAnimationKeys) {
        expect(
          definedAnimationKeys.has(expectedKey),
          `Expected animation for ${expectedKey} to be configured`,
        ).toBe(true);
      }
    });

    it("should have valid frames, spriteKey, and positive frameRate for each animation", () => {
      for (const anim of animations) {
        expect(anim.key).toBeDefined();
        expect(anim.frameRate).toBeGreaterThan(0);
        expect(typeof anim.repeat).toBe("number");
        expect(anim.animationsFrames.length).toBeGreaterThan(0);

        for (const frame of anim.animationsFrames) {
          expect(frame.spriteKey).toBe(Sprite.StickMan);
          expect(frame.start).toBeGreaterThanOrEqual(0);
          expect(frame.end).toBeGreaterThanOrEqual(frame.start);
          if (frame.reverse !== undefined) {
            expect(typeof frame.reverse).toBe("boolean");
          }
        }
      }
    });

    it("should properly configure reverse flags for left-facing / specific animations", () => {
      const reversedAnimKeys = [
        StickManAnimation.JumpL,
        StickManAnimation.EndCrouchL,
        StickManAnimation.StartCrouchL,
        StickManAnimation.DropL,
        StickManAnimation.SJumpL,
      ];

      for (const key of reversedAnimKeys) {
        const anim = animations.find((a) => a.key === key);
        expect(anim).toBeDefined();
        expect(anim?.animationsFrames.every((f) => f.reverse === true)).toBe(true);
      }
    });

    it("should configure looping (repeat: -1) for continuous animations", () => {
      const loopingKeys = [
        StickManAnimation.WalkL,
        StickManAnimation.WalkR,
        StickManAnimation.RunL,
        StickManAnimation.RunR,
        StickManAnimation.WallHangL,
        StickManAnimation.WallHangR,
        StickManAnimation.WallHangC,
        StickManAnimation.Idle,
        StickManAnimation.CrouchL,
        StickManAnimation.CrouchR,
        StickManAnimation.ClimbL,
        StickManAnimation.ClimbC,
        StickManAnimation.ClimbR,
        StickManAnimation.AttackL,
        StickManAnimation.AttackR,
        StickManAnimation.CrouchIdle,
      ];

      for (const key of loopingKeys) {
        const anim = animations.find((a) => a.key === key);
        expect(anim?.repeat, `Expected repeat: -1 for ${key}`).toBe(-1);
      }
    });

    it("should configure single play (repeat: 0) for transition and jump animations", () => {
      const singlePlayKeys = [
        StickManAnimation.JumpL,
        StickManAnimation.JumpR,
        StickManAnimation.StartCrouchL,
        StickManAnimation.StartCrouchR,
        StickManAnimation.EndCrouchL,
        StickManAnimation.EndCrouchR,
        StickManAnimation.SJumpL,
        StickManAnimation.SJumpR,
        StickManAnimation.DropL,
        StickManAnimation.DropR,
      ];

      for (const key of singlePlayKeys) {
        const anim = animations.find((a) => a.key === key);
        expect(anim?.repeat, `Expected repeat: 0 for ${key}`).toBe(0);
      }
    });
  });

  describe("playerMovement", () => {
    const directionalActions = [
      StickManAction.Walk,
      StickManAction.Run,
      StickManAction.Jump,
      StickManAction.Crouch,
      StickManAction.ClimbL,
      StickManAction.ClimbR,
      StickManAction.ClimbC,
      StickManAction.Attack,
    ];
    const allDirections = Object.values(StickManDirection);

    it("should have movement definitions for all standard directional actions and directions", () => {
      for (const action of directionalActions) {
        expect(playerMovement[action], `Missing config for action ${action}`).toBeDefined();
        for (const direction of allDirections) {
          const moveConfig = playerMovement[action][direction];
          expect(
            moveConfig,
            `Missing movement config for action: ${action}, direction: ${direction}`,
          ).toBeDefined();
          expect(typeof moveConfig.vX).toBe("number");
          expect(typeof moveConfig.vY).toBe("number");
          expect(moveConfig.playerAnimation).toBeDefined();
        }
      }
    });

    it("should configure specialized movement actions (Fall, FallEnd, Angel)", () => {
      expect(playerMovement.Fall.None).toEqual({
        playerAnimation: StickManAnimation.Fall,
        vX: 0,
        vY: 1,
      });

      expect(playerMovement.FallEnd.Forward).toEqual({
        playerAnimation: StickManAnimation.DropC,
        vX: 0,
        vY: 0,
      });
      expect(playerMovement.FallEnd.Reverse).toEqual({
        playerAnimation: StickManAnimation.FallEnd,
        vX: 0,
        vY: 0,
      });

      expect(playerMovement.Angel.None).toEqual({
        playerAnimation: StickManAnimation.Angel,
        vX: 0,
        vY: -1,
      });
    });

    it("should configure correct horizontal velocity signs for Walk and Run", () => {
      expect(playerMovement.Walk.Forward.vX).toBe(1);
      expect(playerMovement.Walk.Forward.vY).toBe(0);
      expect(playerMovement.Walk.Forward.playerAnimation).toBe(StickManAnimation.WalkR);

      expect(playerMovement.Walk.Reverse.vX).toBe(-1);
      expect(playerMovement.Walk.Reverse.vY).toBe(0);
      expect(playerMovement.Walk.Reverse.playerAnimation).toBe(StickManAnimation.WalkL);

      expect(playerMovement.Walk.None.vX).toBe(0);
      expect(playerMovement.Walk.None.vY).toBe(0);
      expect(playerMovement.Walk.None.playerAnimation).toBe(StickManAnimation.Idle);

      expect(playerMovement.Run.Forward.vX).toBe(2);
      expect(playerMovement.Run.Reverse.vX).toBe(-2);
      expect(playerMovement.Run.None.vX).toBe(0);
    });

    it("should configure vertical velocities for climbing", () => {
      expect(playerMovement.ClimbC.Forward.vY).toBe(-1);
      expect(playerMovement.ClimbC.Reverse.vY).toBe(1);
      expect(playerMovement.ClimbC.None.vY).toBe(0);

      expect(playerMovement.ClimbL.Forward.vY).toBe(-1);
      expect(playerMovement.ClimbL.Reverse.vY).toBe(1);
      expect(playerMovement.ClimbL.None.vY).toBe(0);

      expect(playerMovement.ClimbR.Forward.vY).toBe(-1);
      expect(playerMovement.ClimbR.Reverse.vY).toBe(1);
      expect(playerMovement.ClimbR.None.vY).toBe(0);
    });

    it("should configure startAnimation and endAnimation for Crouch and Climb where applicable", () => {
      expect(playerMovement.Crouch.Forward.startAnimation).toBe(StickManAnimation.StartCrouchR);
      expect(playerMovement.Crouch.Forward.endAnimation).toBe(StickManAnimation.EndCrouchR);

      expect(playerMovement.Crouch.Reverse.startAnimation).toBe(StickManAnimation.StartCrouchL);
      expect(playerMovement.Crouch.Reverse.endAnimation).toBe(StickManAnimation.EndCrouchL);

      expect(playerMovement.ClimbR.Forward.startAnimation).toBe(StickManAnimation.SJumpR);
      expect(playerMovement.ClimbR.Forward.endAnimation).toBe(StickManAnimation.DropR);
      expect(playerMovement.ClimbR.Reverse.startAnimation).toBe(StickManAnimation.DropR);
      expect(playerMovement.ClimbR.Reverse.endAnimation).toBe(StickManAnimation.DropR);

      expect(playerMovement.ClimbL.Forward.startAnimation).toBe(StickManAnimation.SJumpL);
      expect(playerMovement.ClimbL.Forward.endAnimation).toBe(StickManAnimation.DropL);
    });
  });
});
