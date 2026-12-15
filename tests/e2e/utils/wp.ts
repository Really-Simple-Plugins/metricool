import { execFileSync } from 'node:child_process';

/**
 * Checks whether each WordPress option has a non-empty value.
 *
 * @param options WordPress option names to check.
 * @returns Map of option name to boolean indicating whether it is stored.
 */
export const readStoredOptions = (options: string[]): Record<string, boolean> => {
    const php = `
        $stored = [];
        foreach (${JSON.stringify(options)} as $option) {
            $stored[$option] = !empty(get_option($option));
        }
        echo wp_json_encode($stored);
    `;
    const output = execFileSync('wp', ['eval', php], { encoding: 'utf8' });

    return JSON.parse(output);
};
