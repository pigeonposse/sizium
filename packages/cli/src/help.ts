import {
	bold,
	green,
	dim,
	yellow,
	cyan,
	inverse,
	magenta,
	underline,
} from './_shared/color'
import { exit }     from './_shared/process'
import { RES_TYPE } from './const'

export const printHelp = ( name: string, description: string, docsURL: string, version: string ): void => {

	name = name.toLowerCase()

	console.log( `${inverse( bold( ' ' + name + ' help ' ) )}

${description}

${bold( 'Usage:' )} ${cyan( name )} ${green( '<package[,package...]>' )} ${yellow( '[...flags]' )}
       ${cyan( name )} ${yellow( '-i' )} ${green( '<package[,package...]>' )} ${yellow( '[...flags]' )}

${bold( 'Options:' )}      

  ${yellow( '-i, --input' )}           ${dim( 'Library input. Accepted:' )}
                         ${dim( '  - libraryID (name@version)' )}
                         ${dim( '  - comma-separated list for comparison (chalk,react)' )}
                         ${dim( '  - path (dir to project / file to package.json)' )}
                         ${dim( '  - URL (to https://www.npmjs.com/package/chalk or link to package.json)' )}
  ${yellow( '-r, --res' )}             ${dim( `Type of response. ${Object.values( RES_TYPE ).join( ', ' )}` )}

${bold( 'Global options:' )}

  ${yellow( '-h, --help' )}             ${dim( 'Show help message' )}
  ${yellow( '-v, --version' )}          ${dim( 'Show version' )}
  ${yellow( '--time' )}                 ${dim( 'Show timeout' )}

${bold( 'Examples:' )}

  ${dim( 'From name (positional)' )} ${cyan( `${name} chalk` )}
  ${dim( 'From name with flag' )}    ${cyan( `${name} -i clippium` )}
  ${dim( 'Name and version' )}       ${cyan( `${name} binarium@2.0.5` )}
  ${dim( 'Compare packages' )}       ${cyan( `${name} clippium,sizium` )}
  ${dim( 'Compare with flag' )}      ${cyan( `${name} -i clippium,sizium` )}
  ${dim( 'Compare as JSON' )}        ${cyan( `${name} clippium,sizium --res ${RES_TYPE.JSON}` )}
  ${dim( 'With npm / npx' )}        ${cyan( `npx sizium clippium,sizium` )}
                         ${cyan( `npx sizium -i clippium` )}
  ${dim( 'With pnpm' )}              ${cyan( `pnpm dlx sizium -i clippium` )}
  ${dim( 'With bun' )}               ${cyan( `bunx sizium -i clippium` )}
  ${dim( 'With Deno' )}              ${cyan( `deno run -A npm:sizium -i clippium` )}
  ${dim( 'From local dir' )}         ${cyan( `${name} -i ./` )}
  ${dim( 'From package file' )}      ${cyan( `${name} -i ./package.json` )}
  ${dim( 'From URL' )}               ${cyan( `${name} -i https://raw.githubusercontent.com/pigeonposse/binarium/refs/heads/main/package.json` )}
  ${dim( 'Return only size' )}       ${cyan( `${name} -i chalk --res ${RES_TYPE.SIZE}` )}

${bold( 'More info:' )}               ${magenta( underline( docsURL ) )}

${bold( 'Version:' )}                 ${dim( version )}
	` )

	exit( 0 )

}
