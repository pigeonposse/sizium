export type LocalSourceKind = 'file' | 'dir'

export type LocalPackageFile = {
	name        : string
	content     : string
	kind        : LocalSourceKind
	sourceName? : string
}

export type LocalFileInput = {
	file        : File
	kind        : LocalSourceKind
	sourceName? : string
}

type EntryItem = DataTransferItem & {
	webkitGetAsEntry? : () => FileSystemEntry | null
}

const MAX_DIRECTORY_DEPTH = 2

const IGNORED_DIRECTORIES = new Set( [
	'node_modules',
	'dist',
	'build',
	'coverage',
	'tmp',
	'temp',
	'vendor',
	'venv',
	'__pycache__',
] )

const isIgnoredDirectory = ( name: string ) => {

	return name.startsWith( '.' ) || IGNORED_DIRECTORIES.has( name )

}

type PickerFileHandle = {
	kind    : 'file'
	name    : string
	getFile : () => Promise<File>
}

type PickerDirectoryHandle = {
	kind   : 'directory'
	name   : string
	values : () => AsyncIterable<PickerFileHandle | PickerDirectoryHandle>
}

type DirectoryPickerWindow = Window & {
	showDirectoryPicker? : ( options?: { mode?: 'read' | 'readwrite' } ) => Promise<PickerDirectoryHandle>
}

const getEntryFile = ( entry: FileSystemFileEntry ) => new Promise<File>( ( resolve, reject ) => {

	entry.file( resolve, reject )

} )

const readDirectoryEntries = ( entry: FileSystemDirectoryEntry ) => new Promise<FileSystemEntry[]>( ( resolve, reject ) => {

	entry.createReader().readEntries( resolve, reject )

} )

const findPackageJsonInDirectory = async ( entry: FileSystemDirectoryEntry, depth = 0 ): Promise<File | undefined> => {

	if ( depth > MAX_DIRECTORY_DEPTH ) return undefined

	const entries     = await readDirectoryEntries( entry )
	const packageJson = entries.find( item => item.isFile && item.name === 'package.json' )

	if ( packageJson ) return getEntryFile( packageJson as FileSystemFileEntry )

	if ( depth === MAX_DIRECTORY_DEPTH ) return undefined

	for ( const child of entries ) {

		if ( !child.isDirectory || isIgnoredDirectory( child.name ) ) continue
		const found = await findPackageJsonInDirectory( child as FileSystemDirectoryEntry, depth + 1 )
		if ( found ) return found

	}

	return undefined

}

/**
 * Reads package.json files (or project folders containing one) from a drop event.
 *
 * @param   {DataTransfer | null}       dataTransfer - Drop event data transfer.
 * @returns {Promise<LocalFileInput[]>}              Found package-like files.
 */
export const getDroppedPackageFiles = async ( dataTransfer: DataTransfer | null ): Promise<LocalFileInput[]> => {

	if ( !dataTransfer ) return []

	const files   = [] as LocalFileInput[]
	const items   = Array.from( dataTransfer.items || [] )
	const entries = items
		.map( item => ( item as EntryItem ).webkitGetAsEntry?.() ?? null )
		.filter( ( entry ): entry is FileSystemEntry => entry !== null )

	if ( entries.length > 0 ) {

		for ( const entry of entries ) {

			if ( entry.isFile ) {

				const file = await getEntryFile( entry as FileSystemFileEntry )
				if ( file.name.toLowerCase().endsWith( '.json' ) ) files.push( {
					file,
					kind : 'file',
				} )

			}
			else if ( entry.isDirectory ) {

				const file = await findPackageJsonInDirectory( entry as FileSystemDirectoryEntry )
				if ( file ) files.push( {
					file,
					kind       : 'dir',
					sourceName : entry.name,
				} )

			}

		}

		return files

	}

	for ( const file of Array.from( dataTransfer.files || [] ) ) {

		if ( file.name.toLowerCase().endsWith( '.json' ) ) files.push( {
			file,
			kind : 'file',
		} )

	}

	return files

}

/**
 * Selects the root package.json file(s) from a folder picker file list.
 *
 * @param   {File[]}           files - Files returned by a webkitdirectory input.
 * @returns {LocalFileInput[]}       Root-level package.json inputs with their folder name.
 */
export const getFolderPackageFiles = ( files: File[] ): LocalFileInput[] => {

	const packages = files.filter( file => {

		const path    = file.webkitRelativePath || file.name
		const folders = path.split( '/' ).slice( 0, -1 )
		return path.split( '/' ).pop() === 'package.json'
			&& !folders.some( part => isIgnoredDirectory( part ) )

	} )

	if ( packages.length === 0 ) return []

	const getDepth = ( file: File ) => ( file.webkitRelativePath || file.name ).split( '/' ).length
	const minDepth = Math.min( ...packages.map( getDepth ) )

	return packages
		.filter( file => getDepth( file ) === minDepth )
		.map( file => {

			const parts = ( file.webkitRelativePath || file.name ).split( '/' )
			return {
				file,
				kind       : 'dir',
				sourceName : parts.length > 1 ? parts[0] : undefined,
			}

		} )

}

/**
 * Filters valid JSON file inputs selected from a file picker.
 *
 * @param   {File[]}           files - Selected files.
 * @returns {LocalFileInput[]}       JSON file inputs.
 */
export const getJsonFiles = ( files: File[] ): LocalFileInput[] => files
	.filter( file => file.name.toLowerCase().endsWith( '.json' ) )
	.map( file => ( {
		file,
		kind : 'file',
	} ) )

/**
 * Reads local package files as text.
 *
 * @param   {LocalFileInput[]}            inputs - Files to read.
 * @returns {Promise<LocalPackageFile[]>}        File names, contents and source metadata.
 */
export const readLocalFiles = async ( inputs: LocalFileInput[] ): Promise<LocalPackageFile[]> => {

	return await Promise.all( inputs.map( async ( {
		file,
		kind,
		sourceName,
	} ) => ( {
		name    : file.name,
		content : await file.text(),
		kind,
		sourceName,
	} ) ) )

}

const findPackageJsonHandle = async ( directory: PickerDirectoryHandle, depth = 0 ): Promise<File | undefined> => {

	if ( depth > MAX_DIRECTORY_DEPTH ) return undefined

	const subdirectories: PickerDirectoryHandle[] = []

	for await ( const entry of directory.values() ) {

		if ( entry.kind === 'file' ) {

			if ( entry.name === 'package.json' ) return await entry.getFile()

		}
		else if ( !isIgnoredDirectory( entry.name ) ) {

			subdirectories.push( entry )

		}

	}

	if ( depth === MAX_DIRECTORY_DEPTH ) return undefined

	for ( const subdirectory of subdirectories ) {

		const found = await findPackageJsonHandle( subdirectory, depth + 1 )
		if ( found ) return found

	}

	return undefined

}

/**
 * Whether the browser supports the File System Access directory picker.
 *
 * @returns {boolean} True when available.
 */
export const supportsDirectoryPicker = () => {

	return typeof window !== 'undefined'
		&& typeof ( window as DirectoryPickerWindow ).showDirectoryPicker === 'function'

}

/**
 * Opens the native directory picker and reads only the package.json,
 * skipping heavy directories such as node_modules and hidden folders.
 *
 * @returns {Promise<LocalFileInput[] | undefined>} Package input(s), or undefined if cancelled/unsupported.
 */
export const pickProjectFolderFiles = async (): Promise<LocalFileInput[] | undefined> => {

	const picker = ( window as DirectoryPickerWindow ).showDirectoryPicker
	if ( !picker ) return undefined

	try {

		const directory   = await picker.call( window, { mode: 'read' } )
		const packageJson = await findPackageJsonHandle( directory )
		return packageJson
			? [
				{
					file       : packageJson,
					kind       : 'dir',
					sourceName : directory.name,
				},
			]
			: []

	}
	catch ( error ) {

		if ( error instanceof Error && error.name === 'AbortError' ) return undefined
		throw error

	}

}
