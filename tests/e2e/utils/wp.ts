import { execFileSync } from 'node:child_process';

/**
 * Runs a WP-CLI command against the E2E WordPress site and returns its trimmed stdout.
 *
 * @param args WP-CLI arguments (without the leading `wp` binary).
 * @returns Trimmed stdout from WP-CLI.
 */
export const wp = (...args: string[]): string => execFileSync('wp', args, { encoding: 'utf8' }).trim();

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
    const output = wp('eval', php);

    return JSON.parse(output);
};
