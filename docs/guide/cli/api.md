# `@sizium/cli` - API documentation

## Functions

### run()

```ts
function run(): Promise<void>
```

Executes the CLI command based on the provided flags and options.

Accepts a package specification through `-i, --input` or positional args.
Comma-separated inputs are compared side by side.

#### Returns

`Promise`\<`void`\>

***

### updater()

```ts
function updater(__namedParameters: {
  name: string;
  version: string;
}): Promise<void>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `object` |
| `__namedParameters.name` | `string` |
| `__namedParameters.version` | `string` |

#### Returns

`Promise`\<`void`\>
