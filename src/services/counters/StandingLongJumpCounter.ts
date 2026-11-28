import { StandingLongJumpCounter as SharedJudge, toLongJumpPose } from '@ai-sport/core';
import type { JumpMatCalibration, JumpContactObservation } from '@ai-sport/core';
import type { Pose } from '../../types';
import { ExerciseCounter } from '../ExerciseCounter';

/** Pixel-space camera adapter. All judging and measurement live in @ai-sport/core. */
export class StandingLongJumpCounter extends ExerciseCounter {
  private readonly judge = new SharedJudge();

  protected onFrameIntervalChanged(): void {
    this.judge.setFrameInterval(this.frameIntervalMs);
  }
  processFrame(pose: Pose, contacts: JumpContactObservation[] = []): void {
    this.totalFrames++;
    this.judge.processFrame(toLongJumpPose(pose, 'pixels'), contacts);
    this.count = this.judge.getCount();
    this.lastState = this.judge.getPhase();
    this.invalidCount = this.judge.getDebugState().metrics.invalidCount ?? 0;
  }
  reset(): void {
    super.reset();
    this.judge.reset();
    this.onFrameIntervalChanged();
  }
  setUserHeight(cm: number): void {
    this.judge.setUserHeight(cm);
  }
  getUserHeight(): number {
    return this.judge.getUserHeight();
  }
  getDistance(): number {
    return this.judge.getDistance();
  }
  getResultValue(): number {
    return this.getDistance();
  }
  getResultUnit(): string {
    return 'cm';
  }
  getRate(): number {
    return 0;
  }
  getPhase(): string {
    return this.judge.getPhase();
  }
  isCalibrated(): boolean {
    return this.judge.isCalibrated();
  }
  getCalibrationInfo() {
    return this.judge.getCalibrationInfo();
  }
  getMeasurementMode(): string {
    return this.judge.getMeasurementMode();
  }
  needsReview(): boolean {
    return this.judge.needsReview();
  }
  /** Calibration and contour points use normalized image coordinates, like the shared judge. */
  setMatCalibration(calibration: JumpMatCalibration): void {
    this.judge.setMatCalibration(calibration);
  }
  clearMatCalibration(): void {
    this.judge.clearMatCalibration();
  }
  getFeedback() {
    return this.judge.getFeedback();
  }
  protected getKeyMetrics(): Record<string, number> {
    return this.judge.getDebugState().metrics;
  }
}
