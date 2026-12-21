import {it,expect,vi,afterEach} from 'vitest';
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules();});
it('blocks status, generation and refinement before any network access in public builds',async()=>{
 vi.stubEnv('PROD',true);vi.resetModules();const fetch=vi.fn();vi.stubGlobal('fetch',fetch);
 const {getServerStatus,liveDirectionService}=await import('../ai/service');const {liveRefinementService}=await import('../ai/refinementService');
 const status={ready:true,token:'a'.repeat(64),model:'claude-haiku-5-5',reason:'',usage:{estimatedUsd:0,requests:0,limitUsd:.1,maxRequests:2}};
 const signal=new AbortController().signal;
 await expect(getServerStatus(signal)).rejects.toThrow('Mock Mode only');
 await expect(liveDirectionService(status).propose({} as never,signal)).rejects.toThrow('Mock Mode only');
 await expect(liveRefinementService(status).propose({} as never,signal)).rejects.toThrow('Mock Mode only');expect(fetch).not.toHaveBeenCalled();
});
it('preserves local development provider availability',async()=>{vi.stubEnv('PROD',false);vi.resetModules();const {localAiEnabled,requireLocalAi}=await import('./policy');expect(localAiEnabled).toBe(true);expect(requireLocalAi).not.toThrow();});
