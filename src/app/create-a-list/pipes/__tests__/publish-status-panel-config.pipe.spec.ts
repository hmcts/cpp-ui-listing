import { PublishStatusPanelConfigPipe } from '../publish-status-panel-config.pipe';
import { PublishOutcome } from '../../models/publish-list.dto';

describe('PublishStatusPanelConfigPipe', () => {
  let pipe: PublishStatusPanelConfigPipe;

  beforeEach(() => {
    pipe = new PublishStatusPanelConfigPipe();
  });

  it('should return success config for null', () => {
    expect(pipe.transform(null)).toEqual({ icon: 'tick', type: 'success' });
  });

  it('should return success config for undefined', () => {
    expect(pipe.transform(undefined)).toEqual({ icon: 'tick', type: 'success' });
  });

  it('should return warn/invalid for FAILED/SUCCESSFUL', () => {
    expect(
      pipe.transform({
        publishStatus: PublishOutcome.FAILED,
        downloadStatus: PublishOutcome.SUCCESSFUL
      })
    ).toEqual({ icon: 'warn', type: 'invalid' });
  });

  it('should return warn/invalid for SUCCESSFUL/FAILED', () => {
    expect(
      pipe.transform({
        publishStatus: PublishOutcome.SUCCESSFUL,
        downloadStatus: PublishOutcome.FAILED
      })
    ).toEqual({ icon: 'warn', type: 'invalid' });
  });

  it('should return warn/invalid for FAILED/FAILED', () => {
    expect(
      pipe.transform({
        publishStatus: PublishOutcome.FAILED,
        downloadStatus: PublishOutcome.FAILED
      })
    ).toEqual({ icon: 'warn', type: 'invalid' });
  });

  it('should return warn/notice for requestTimedOut', () => {
    expect(
      pipe.transform({
        publishStatus: PublishOutcome.REQUESTED,
        downloadStatus: PublishOutcome.REQUESTED,
        requestTimedOut: true
      })
    ).toEqual({ icon: 'warn', type: 'notice' });
  });

  it('should return success config for REQUESTED/REQUESTED and not timed out', () => {
    expect(
      pipe.transform({
        publishStatus: PublishOutcome.REQUESTED,
        downloadStatus: PublishOutcome.REQUESTED,
        requestTimedOut: false
      })
    ).toEqual({ icon: 'tick', type: 'success' });
  });

  it('should return success config for SUCCESSFUL/SUCCESSFUL', () => {
    expect(
      pipe.transform({
        publishStatus: PublishOutcome.SUCCESSFUL,
        downloadStatus: PublishOutcome.SUCCESSFUL
      })
    ).toEqual({ icon: 'tick', type: 'success' });
  });
});
