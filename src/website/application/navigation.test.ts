import { expect, it } from 'vitest';
import { applicationUrl, readApplicationRoute, rootScreen } from './navigation';
it('routes explicit review URLs to the application even with old prototype/library or tracking parameters',()=>{
 for(const search of ['?concept=fieldnotes-app&review=stage4b','?review=stage4b&utm_source=chatgpt.com','?concept=fieldnotes-refined&review=stage4b','?library=1&review=stage4b'])expect(rootScreen(search)).toBe('application');
 expect(rootScreen('?concept=fieldnotes-refined')).toBe('refined');expect(rootScreen('?library=1')).toBe('library');
});
it('keeps navigation relative to the same origin and consumes the review command',()=>{
 const path=applicationUrl('saved-project',true);expect(path).toBe('/?concept=fieldnotes-app&project=saved-project&view=proposals');expect(path).not.toContain('review=');
 for(const origin of ['http://127.0.0.1:5174','http://localhost:5174'])expect(new URL(path,origin).origin).toBe(origin);
 expect(readApplicationRoute(new URL(path,'http://localhost:5174').search)).toEqual({review:false,projectId:'saved-project',projects:false,proposals:true});expect(readApplicationRoute(applicationUrl(null).slice(1)).projects).toBe(true);
});
it('opens Fieldnotes by default while retaining explicit development archives',()=>{
 for(const search of ['','?utm_source=review','?concept=unknown','?project=saved&view=studio'])expect(rootScreen(search)).toBe('application');
 for(const search of ['?concept=comparison','?concept=fieldnotes','?concept=light-table','?concept=viewfinder'])expect(rootScreen(search)).toBe('concepts');
});
