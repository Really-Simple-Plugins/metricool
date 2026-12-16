import { execFileSync as runCommand } from 'node:child_process';

/**
 * Runs a WP-CLI command against the E2E WordPress site and returns its trimmed stdout.
 *
 * @param args WP-CLI arguments (without the leading `wp` binary).
 * @returns Trimmed stdout from WP-CLI.
 */
export const wp = (...args: string[]): string => {
    return runCommand('wp', args, { encoding: 'utf8' }).trim();
};

/**
 * Reads a WordPress option using `get_option()`.
 *
 * @param option WordPress option name.
 * @returns Decoded option value, or `false` when the option does not exist.
 */
export const getOption = (option: string): unknown => {
    const php = `echo wp_json_encode(get_option(${JSON.stringify(option)}));`;
    const output = wp('eval', php);

    return JSON.parse(output);
};

/**
 * Returns only whether a WordPress option exists. Can also be used to assert if
 * a secret option exists to prevent the value from showing in the logs or reports.
 *
 * @param option WordPress option name.
 * @returns `true` when `get_option()` does not return `false`.
 */
export const hasOption = (option: string): boolean => {
    const php = `echo get_option(${JSON.stringify(option)}) === false ? 'false' : 'true';`;

    return wp('eval', php) === 'true';
};
