export const toToolResult = <T extends object>( data: T ) => {

	return {
		content : [
			{
				type : 'text' as const,
				text : JSON.stringify( data, null, 2 ),
			},
		],
		structuredContent : data as Record<string, unknown>,
	}

}

export const READ_ONLY_TOOL_ANNOTATIONS = {
	readOnlyHint    : true,
	destructiveHint : false,
	openWorldHint   : true,
} as const
