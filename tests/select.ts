import type {Locator} from '@playwright/test';
export async function selectOption(control:Locator,value:string){
 await control.click();
 const options=control.locator('..').getByRole('option');
 for(let i=0;i<await options.count();i++)if(await options.nth(i).getAttribute('data-value')===value){await options.nth(i).click();return;}
 throw new Error(`Missing select option ${value}`);
}
